const Worker = require("../models/Worker");
const Job = require("../models/Job");
const Notification = require("../models/Notification");
const User = require("../models/User");
const Contractor = require("../models/Contractor");
const Review = require("../models/Review");

// Get all workers (browse available workers)
const getAllWorkers = async (req, res) => {
  try {
    const workers = await Worker.find().populate("user", "name email");
    res.status(200).json(workers);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get a single worker by ID
const getWorkerById = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id)
      .populate("user", "name email")
      .populate("jobHistory");
    if (!worker) {
      return res.status(404).json({ message: "Worker not found" });
    }
    res.status(200).json(worker);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Worker accepts a job
const acceptJob = async (req, res) => {
  try {
    const { jobId } = req.body;
    const worker = await Worker.findById(req.params.id).populate("user", "name email");
    if (!worker) {
      return res.status(404).json({ message: "Worker not found" });
    }
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    job.status = "accepted";
    job.assignedWorker = worker._id;
    await job.save();

    worker.availability = "busy";
    worker.jobHistory.push(job._id);
    await worker.save();

    const notification = new Notification({
      user_id: job.postedBy,
      worker_id: worker._id,
      job_id: job._id,
      message: `Worker ${worker.user.name} has accepted your job "${job.title}"! 🎉`,
      type: 'job_accepted'
    });
    await notification.save();

    res.status(200).json({ message: "Job accepted! Customer notified.", job });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Worker declines a job
const declineJob = async (req, res) => {
  try {
    const { jobId } = req.body;
    const [job, worker] = await Promise.all([
      Job.findById(jobId),
      Worker.findById(req.params.id).populate('user', 'name'),
    ]);

    if (!job) return res.status(404).json({ message: "Job not found" });
    if (!worker) return res.status(404).json({ message: "Worker not found" });

    const workerName = worker.user?.name || 'The worker';

    if (worker.contractor) {
      job.status = 'accepted';
      job.assignedWorker = null;
      const contractor = await Contractor.findById(worker.contractor);
      if (contractor) {
        await Notification.create({
          user_id: contractor.user,
          job_id: job._id,
          type: 'general',
          message: `${workerName} declined the job "${job.title}". Please assign another worker.`,
        });
      }
    } else {
      job.status = 'open';
      job.assignedWorker = null;
    }
    await job.save();

    await Notification.create({
      user_id: job.postedBy,
      job_id: job._id,
      type: 'general',
      message: `${workerName} has declined your job "${job.title}". ${worker.contractor ? 'Your contractor will assign a replacement.' : 'The job is back to open and a new worker can be found.'}`,
    });

    worker.availability = 'available';
    await worker.save();

    res.status(200).json({ message: "Job declined" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Worker updates availability
const updateAvailability = async (req, res) => {
  try {
    const { availability } = req.body;
    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ message: "Worker not found" });
    }
    worker.availability = availability;
    await worker.save();
    res.status(200).json({ message: "Availability updated", worker });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Worker updates their profile
const updateProfile = async (req, res) => {
  try {
    const { phone, location, skills, certifications, experience, bio, profilePicture } = req.body;
    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ message: "Worker not found" });
    }
    if (phone !== undefined) worker.phone = phone;
    if (location !== undefined) worker.location = location;
    if (skills !== undefined) worker.skills = skills;
    if (certifications !== undefined) worker.certifications = certifications;
    if (experience !== undefined) worker.experience = experience;
    if (bio !== undefined) worker.bio = bio;
    if (profilePicture !== undefined) worker.profilePicture = profilePicture;
    await worker.save();
    res.status(200).json({ message: "Profile updated successfully!", worker });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get worker's job history
const getJobHistory = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id).populate("jobHistory");
    if (!worker) {
      return res.status(404).json({ message: "Worker not found" });
    }
    res.status(200).json(worker.jobHistory);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Side-by-side compare — accepts ?ids=id1,id2,id3
const compareWorkers = async (req, res) => {
  try {
    const ids = (req.query.ids || '').split(',').filter(Boolean);
    if (!ids.length) return res.status(400).json({ message: 'ids required' });

    const workers = await Worker.find({ _id: { $in: ids } }).populate('user', 'name email');

    const ratings = await Review.aggregate([
      { $match: { worker: { $in: workers.map(w => w._id) } } },
      { $group: { _id: '$worker', avgRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }
    ]);

    const ratingMap = {};
    ratings.forEach(r => { ratingMap[r._id.toString()] = r; });

    const result = workers.map(w => ({
      ...w.toObject(),
      avgRating: ratingMap[w._id.toString()]?.avgRating || 0,
      reviewCount: ratingMap[w._id.toString()]?.reviewCount || 0,
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all jobs assigned to this worker
const getAssignedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ assignedWorker: req.params.id })
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Worker applies for an open job listing
const applyForJob = async (req, res) => {
  try {
    const { jobId, workerId } = req.body;
    const job = await Job.findById(jobId).populate('postedBy', 'name');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.status !== 'open') return res.status(400).json({ message: 'Job is no longer available' });
    if (job.assignedWorker) return res.status(400).json({ message: 'This job already has an assigned worker' });

    const alreadyApplied = job.applicants.some(id => id.toString() === workerId);
    if (alreadyApplied) return res.status(400).json({ message: 'You have already applied for this job' });

    job.applicants.push(workerId);
    await job.save();

    const worker = await Worker.findById(workerId).populate('user', 'name');
    const notification = new Notification({
      user_id: job.postedBy._id,
      worker_id: workerId,
      job_id: jobId,
      type: 'job_application',
      message: `${worker.user.name} applied for your job: "${job.title}"`
    });
    await notification.save();

    res.status(200).json({ message: 'Application submitted successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get worker inbox — hire request notifications
const getWorkerInbox = async (req, res) => {
  try {
    const { userId } = req.params;
    const notifications = await Notification.find({ user_id: userId, type: 'hire_request' })
      .populate('job_id')
      .populate('customer_id', 'name email')
      .sort({ sent_date: -1 });
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getAllWorkers,
  getWorkerById,
  acceptJob,
  declineJob,
  updateAvailability,
  updateProfile,
  getJobHistory,
  getWorkerInbox,
  applyForJob,
  getAssignedJobs,
  compareWorkers,
};