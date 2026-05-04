const Notification = require('../models/Notification');
const Worker = require('../models/Worker');
const Job = require('../models/Job');
const Contractor = require('../models/Contractor');
const Review = require('../models/Review');
const Complaint = require('../models/Complaint');

// Customer sends a hire request to a specific worker (creates a new job from form details)
const sendHireRequest = async (req, res) => {
  try {
    const { workerId, contractorId, customerId, jobId, title, description, budget, location, duration, startDate } = req.body;

    // Direct-to-contractor request (customer browsed contractors, no specific worker chosen)
    if (!workerId && contractorId) {
      const contractor = await Contractor.findById(contractorId).populate('user', 'name _id');
      if (!contractor) return res.status(404).json({ message: 'Contractor not found' });

      const job = new Job({
        title, description, budget: Number(budget), location, duration,
        startDate: startDate || null,
        postedBy: customerId,
        status: 'open',
      });
      await job.save();

      await Notification.create({
        user_id: contractor.user._id,
        job_id: job._id,
        customer_id: customerId,
        type: 'hire_request',
        message: `New hire request: "${job.title}" — ${job.location}, ${job.budget} tk, ${job.duration} days${job.startDate ? ', starts ' + new Date(job.startDate).toLocaleDateString() : ''}`,
      });

      return res.status(201).json({ message: 'Hire request sent to contractor!' });
    }

    const worker = await Worker.findById(workerId)
      .populate('user', 'name')
      .populate({ path: 'contractor', populate: { path: 'user', select: 'name _id' } });
    if (!worker) return res.status(404).json({ message: 'Worker not found' });

    let job;
    if (jobId) {
      // Reuse the existing job posted via PostJob
      job = await Job.findById(jobId);
      if (!job) return res.status(404).json({ message: 'Job not found' });
      job.assignedWorker = workerId;
      await job.save();
    } else {
      // No existing job — came from Browse Workers, create a new one
      job = new Job({
        title,
        description,
        budget,
        location,
        duration,
        startDate: startDate || null,
        postedBy: customerId,
        assignedWorker: workerId,
        status: 'open'
      });
      await job.save();
    }

    // Route notification to contractor if worker belongs to one, otherwise direct to worker
    const recipientUserId = worker.contractor ? worker.contractor.user._id : worker.user._id;
    const notification = new Notification({
      user_id: recipientUserId,
      worker_id: workerId,
      job_id: job._id,
      customer_id: customerId,
      type: 'hire_request',
      message: `New hire request: "${job.title}" — ${job.location}, ${job.budget} tk, ${job.duration} days${job.startDate ? ', starts ' + new Date(job.startDate).toLocaleDateString() : ''}`
    });
    await notification.save();

    res.status(201).json({ message: 'Hire request sent successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getCustomerNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    const notifications = await Notification.find({ user_id: userId })
      .populate('worker_id')
      .populate('job_id')
      .sort({ sent_date: -1 });
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const markNotificationAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const notification = await Notification.findByIdAndUpdate(
      notificationId,
      { is_read: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getUnreadCount = async (req, res) => {
  try {
    const { userId } = req.params;
    const count = await Notification.countDocuments({ user_id: userId, is_read: false });
    res.status(200).json({ unreadCount: count });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all jobs posted by this customer
const getMyJobs = async (req, res) => {
  try {
    const { userId } = req.params;
    const jobs = await Job.find({
      postedBy: userId,
      status: { $in: ['open', 'accepted', 'ongoing', 'completed', 'declined'] }
    }).populate({ path: 'assignedWorker', populate: { path: 'user', select: 'name' } })
      .populate({ path: 'applicants', populate: { path: 'user', select: 'name' } })
      .sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Customer deletes a job post (only if still open/not accepted)
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.status !== 'open') return res.status(400).json({ message: 'Cannot delete a job that has already been accepted.' });
    await job.deleteOne();
    res.status(200).json({ message: 'Job deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Customer marks work as done
const markWorkDone = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    job.workDone = true;
    job.status = 'completed';
    await job.save();

    res.status(200).json({ message: "Work marked as done!", job });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Customer marks payment as done
const markPaymentDone = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    job.paymentDone = true;
    await job.save();

    res.status(200).json({ message: "Payment marked as done!", job });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Customer submits a review for a worker
const submitReview = async (req, res) => {
  try {
    const { jobId, workerId, customerId, rating, comment } = req.body;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.reviewId) return res.status(400).json({ message: "Review already submitted for this job" });

    const review = new Review({ job: jobId, worker: workerId, customer: customerId, rating, comment });
    await review.save();

    job.reviewId = review._id;
    await job.save();

    res.status(201).json({ message: "Review submitted!", review });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Customer files a complaint
const submitComplaint = async (req, res) => {
  try {
    const { jobId, workerId, customerId, description } = req.body;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.complaintId) return res.status(400).json({ message: "Complaint already submitted for this job" });

    const complaint = new Complaint({ job: jobId, worker: workerId, customer: customerId, description });
    await complaint.save();

    job.complaintId = complaint._id;
    await job.save();

    res.status(201).json({ message: "Complaint submitted!", complaint });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all reviews for a worker (shown on worker profile)
const getWorkerReviews = async (req, res) => {
  try {
    const { workerId } = req.params;
    const reviews = await Review.find({ worker: workerId })
      .populate('customer', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get reviews for a specific job (shown in worker job history)
const getJobReview = async (req, res) => {
  try {
    const { jobId } = req.params;
    const review = await Review.find({ job: jobId }).populate('customer', 'name');
    res.status(200).json(review);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Customer accepts a worker who applied for their job
const acceptApplicant = async (req, res) => {
  try {
    const { jobId, workerId, notificationId } = req.body;

    const [job, worker] = await Promise.all([
      Job.findById(jobId),
      Worker.findById(workerId).populate('user', 'name'),
    ]);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (!worker) return res.status(404).json({ message: 'Worker not found' });

    job.assignedWorker = workerId;
    job.status = 'accepted';
    await job.save();

    worker.availability = 'busy';
    if (!worker.jobHistory.includes(jobId)) worker.jobHistory.push(jobId);
    await worker.save();

    await Notification.create({
      user_id: worker.user._id,
      worker_id: workerId,
      job_id: jobId,
      type: 'hire_request',
      message: `Your application was accepted! You have been hired for "${job.title}" — ${job.location}, ${job.budget} tk`,
    });

    if (notificationId) {
      await Notification.findByIdAndUpdate(notificationId, { is_read: true });
    }

    res.status(200).json({ message: 'Worker accepted and hired!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Customer rejects a worker who applied for their job
const rejectApplicant = async (req, res) => {
  try {
    const { jobId, workerId, notificationId } = req.body;

    const [job, worker] = await Promise.all([
      Job.findById(jobId),
      Worker.findById(workerId).populate('user', 'name'),
    ]);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    job.applicants = job.applicants.filter(id => id.toString() !== workerId);
    await job.save();

    if (worker) {
      await Notification.create({
        user_id: worker.user._id,
        worker_id: workerId,
        job_id: jobId,
        type: 'general',
        message: `Your application for "${job.title}" was not selected this time.`,
      });
    }

    if (notificationId) {
      await Notification.findByIdAndUpdate(notificationId, { is_read: true });
    }

    res.status(200).json({ message: 'Applicant rejected.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  sendHireRequest,
  getCustomerNotifications,
  deleteJob,
  markNotificationAsRead,
  getUnreadCount,
  getMyJobs,
  markWorkDone,
  markPaymentDone,
  submitReview,
  submitComplaint,
  getWorkerReviews,
  getJobReview,
  acceptApplicant,
  rejectApplicant,
};
