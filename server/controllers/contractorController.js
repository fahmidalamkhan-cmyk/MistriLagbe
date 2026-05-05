const Contractor = require('../models/Contractor');
const Worker = require('../models/Worker');
const Job = require('../models/Job');
const Notification = require('../models/Notification');
const Review = require('../models/Review');

// Get all workers in this contractor's team
const getMyWorkers = async (req, res) => {
  try {
    const { contractorId } = req.params;
    const workers = await Worker.find({ contractor: contractorId })
      .populate('user', 'name email');
    res.status(200).json(workers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add a worker to the contractor's team
const addWorker = async (req, res) => {
  try {
    const { contractorId, workerId } = req.body;
    const contractor = await Contractor.findById(contractorId);
    if (!contractor) return res.status(404).json({ message: 'Contractor not found' });

    const worker = await Worker.findById(workerId).populate('user', 'name');
    if (!worker) return res.status(404).json({ message: 'Worker not found' });

    if (worker.contractor) {
      return res.status(400).json({ message: 'This worker already belongs to a contractor' });
    }

    if (!contractor.workers.includes(workerId)) {
      contractor.workers.push(workerId);
      await contractor.save();
    }
    worker.contractor = contractorId;
    await worker.save();

    res.status(200).json({ message: `${worker.user.name} added to your team!` });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Remove a worker from the contractor's team
const removeWorker = async (req, res) => {
  try {
    const { contractorId, workerId } = req.body;
    const contractor = await Contractor.findById(contractorId);
    if (!contractor) return res.status(404).json({ message: 'Contractor not found' });

    contractor.workers = contractor.workers.filter(w => w.toString() !== workerId);
    await contractor.save();

    const worker = await Worker.findById(workerId);
    if (worker) { worker.contractor = null; await worker.save(); }

    res.status(200).json({ message: 'Worker removed from team' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Contractor updates a worker's profile
const updateWorkerProfile = async (req, res) => {
  try {
    const { workerId } = req.params;
    const { contractorId, skills, certifications, availability, phone, location, experience, bio } = req.body;

    const worker = await Worker.findById(workerId);
    if (!worker) return res.status(404).json({ message: 'Worker not found' });

    if (worker.contractor?.toString() !== contractorId) {
      return res.status(403).json({ message: 'This worker is not in your team' });
    }

    if (skills !== undefined) worker.skills = skills;
    if (certifications !== undefined) worker.certifications = certifications;
    if (availability !== undefined) worker.availability = availability;
    if (phone !== undefined) worker.phone = phone;
    if (location !== undefined) worker.location = location;
    if (experience !== undefined) worker.experience = experience;
    if (bio !== undefined) worker.bio = bio;

    await worker.save();
    res.status(200).json({ message: 'Worker profile updated!', worker });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get contractor inbox — hire_request notifications
const getInbox = async (req, res) => {
  try {
    const { userId } = req.params;
    const notifications = await Notification.find({ user_id: userId, type: 'hire_request' })
      .populate('job_id')
      .populate('customer_id', 'name email')
      .populate('worker_id')
      .sort({ sent_date: -1 });
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Contractor accepts a hire request without assigning a worker yet
const acceptOnly = async (req, res) => {
  try {
    const { notificationId, jobId, contractorId } = req.body;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    job.status = 'accepted';
    await job.save();

    await Notification.findByIdAndUpdate(notificationId, { is_read: true });
    await Contractor.findByIdAndUpdate(contractorId, { $addToSet: { assignedJobs: job._id } });

    await Notification.create({
      user_id: job.postedBy,
      job_id: job._id,
      type: 'job_accepted',
      message: `Your job "${job.title}" has been accepted! A worker will be assigned shortly.`
    });

    res.status(200).json({ message: 'Job accepted!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Contractor assigns a worker to an already-accepted job
const assignWorker = async (req, res) => {
  try {
    const { jobId, workerId, contractorId } = req.body;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const contractor = await Contractor.findById(contractorId);
    if (!contractor?.assignedJobs.some(id => id.toString() === jobId)) {
      return res.status(403).json({ message: 'This job is not in your accepted jobs' });
    }

    const worker = await Worker.findById(workerId).populate('user', 'name');
    if (!worker) return res.status(404).json({ message: 'Worker not found' });

    job.assignedWorker = workerId;
    await job.save();

    await Notification.create({
      user_id: worker.user._id,
      worker_id: workerId,
      job_id: jobId,
      type: 'hire_request',
      message: `You have been assigned to job: "${job.title}" — ${job.location}, ${job.budget} tk`
    });

    res.status(200).json({ message: `${worker.user.name} assigned to the job!` });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get accepted jobs for a contractor that still need a worker assigned
const getAcceptedJobs = async (req, res) => {
  try {
    const { contractorId } = req.params;
    const contractor = await Contractor.findById(contractorId);
    if (!contractor) return res.status(404).json({ message: 'Contractor not found' });

    const jobs = await Job.find({
      _id: { $in: contractor.assignedJobs },
      status: 'accepted'
    }).populate('postedBy', 'name').sort({ createdAt: -1 });

    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Contractor accepts a hire request and assigns one of their workers
const acceptAndAssign = async (req, res) => {
  try {
    const { notificationId, jobId, assignedWorkerId, contractorId } = req.body;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const assignedWorker = await Worker.findById(assignedWorkerId).populate('user', 'name');
    if (!assignedWorker) return res.status(404).json({ message: 'Worker not found' });

    job.assignedWorker = assignedWorkerId;
    job.status = 'accepted';
    await job.save();

    await Notification.findByIdAndUpdate(notificationId, { is_read: true });

    await Contractor.findByIdAndUpdate(contractorId, { $push: { assignedJobs: job._id } });

    const workerNotification = new Notification({
      user_id: assignedWorker.user._id,
      worker_id: assignedWorkerId,
      job_id: jobId,
      type: 'hire_request',
      message: `You have been assigned to job: "${job.title}" — ${job.location}, ${job.budget} tk`
    });
    await workerNotification.save();

    const customerNotification = new Notification({
      user_id: job.postedBy,
      worker_id: assignedWorkerId,
      job_id: jobId,
      type: 'job_accepted',
      message: `Your job "${job.title}" has been accepted! Worker ${assignedWorker.user.name} will be handling it.`
    });
    await customerNotification.save();

    res.status(200).json({ message: 'Job accepted and worker assigned!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Contractor declines a hire request
const declineRequest = async (req, res) => {
  try {
    const { notificationId, jobId, reason } = req.body;
    const job = await Job.findById(jobId);
    if (job) {
      job.status = 'declined';
      job.declineReason = reason?.trim() || '';
      await job.save();

      const message = reason?.trim()
        ? `Your job "${job.title}" was declined. Reason: ${reason.trim()}`
        : `Your job "${job.title}" was declined by the contractor.`;

      await Notification.create({
        user_id: job.postedBy,
        job_id: job._id,
        type: 'job_declined',
        message
      });
    }

    await Notification.findByIdAndUpdate(notificationId, { is_read: true });

    res.status(200).json({ message: 'Request declined' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Browse all contractors with avg rating
const getAllContractors = async (req, res) => {
  try {
    const contractors = await Contractor.find()
      .populate('user', 'name email')
      .populate({ path: 'workers', populate: { path: 'user', select: 'name' } });

    const results = await Promise.all(contractors.map(async (c) => {
      const workerIds = c.workers.map(w => w._id);
      const agg = workerIds.length
        ? await Review.aggregate([
            { $match: { worker: { $in: workerIds } } },
            { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }
          ])
        : [];
      return {
        ...c.toObject(),
        avgRating: agg[0] ? parseFloat(agg[0].avg.toFixed(1)) : null,
        reviewCount: agg[0]?.count || 0,
      };
    }));

    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Full contractor profile with team workers and ratings
const getContractorProfile = async (req, res) => {
  try {
    const contractor = await Contractor.findById(req.params.id)
      .populate('user', 'name email')
      .populate({ path: 'workers', populate: { path: 'user', select: 'name email' } });

    if (!contractor) return res.status(404).json({ message: 'Contractor not found' });

    const workerIds = contractor.workers.map(w => w._id);
    const [overallAgg, perWorkerAgg] = await Promise.all([
      workerIds.length
        ? Review.aggregate([
            { $match: { worker: { $in: workerIds } } },
            { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }
          ])
        : Promise.resolve([]),
      workerIds.length
        ? Review.aggregate([
            { $match: { worker: { $in: workerIds } } },
            { $group: { _id: '$worker', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
          ])
        : Promise.resolve([]),
    ]);

    const ratingMap = {};
    perWorkerAgg.forEach(r => {
      ratingMap[r._id.toString()] = { avg: parseFloat(r.avg.toFixed(1)), count: r.count };
    });

    const result = {
      ...contractor.toObject(),
      avgRating: overallAgg[0] ? parseFloat(overallAgg[0].avg.toFixed(1)) : null,
      reviewCount: overallAgg[0]?.count || 0,
      workers: contractor.workers.map(w => ({
        ...w.toObject(),
        avgRating: ratingMap[w._id.toString()]?.avg || null,
        reviewCount: ratingMap[w._id.toString()]?.count || 0,
      })),
    };

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getMyWorkers,
  addWorker,
  removeWorker,
  updateWorkerProfile,
  getInbox,
  getAcceptedJobs,
  acceptOnly,
  assignWorker,
  acceptAndAssign,
  declineRequest,
  getAllContractors,
  getContractorProfile,
};