const Worker = require("../models/Worker");
const Job = require("../models/Job");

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
    const worker = await Worker.findById(req.params.id);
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

    res.status(200).json({ message: "Job accepted", job });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Worker declines a job
const declineJob = async (req, res) => {
  try {
    const { jobId } = req.body;
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    job.status = "declined";
    await job.save();

    res.status(200).json({ message: "Job declined", job });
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

module.exports = {
  getAllWorkers,
  getWorkerById,
  acceptJob,
  declineJob,
  updateAvailability,
  getJobHistory,
};