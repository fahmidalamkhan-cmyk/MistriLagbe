const Contractor = require("../models/Contractor");
const Worker = require("../models/Worker");
const Job = require("../models/Job");

// Add a new worker under a contractor
const addWorker = async (req, res) => {
  try {
    const { contractorId, workerId } = req.body;
    const contractor = await Contractor.findById(contractorId);
    if (!contractor) {
      return res.status(404).json({ message: "Contractor not found" });
    }

    contractor.workers.push(workerId);
    await contractor.save();

    res.status(200).json({ message: "Worker added", contractor });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all workers managed by a contractor
const manageWorkers = async (req, res) => {
  try {
    const { contractorId } = req.query;
    const contractor = await Contractor.findById(contractorId).populate("workers");
    if (!contractor) {
      return res.status(404).json({ message: "Contractor not found" });
    }
    res.status(200).json(contractor.workers);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// View incoming job requests for a contractor
const viewJobRequests = async (req, res) => {
  try {
    const { contractorId } = req.query;
    const jobs = await Job.find({ contractor: contractorId, status: "pending" });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Accept a job request
const acceptJobRequest = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    job.status = "accepted";
    await job.save();

    res.status(200).json({ message: "Job request accepted", job });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Reject a job request
const rejectJobRequest = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    job.status = "rejected";
    await job.save();

    res.status(200).json({ message: "Job request rejected", job });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Assign a worker to a job
const assignWorkerToJob = async (req, res) => {
  try {
    const { jobId, workerId, contractorId } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    job.assignedWorker = workerId;
    job.status = "assigned";
    await job.save();

    const contractor = await Contractor.findById(contractorId);
    if (contractor) {
      contractor.assignedJobs.push(job._id);
      await contractor.save();
    }

    res.status(200).json({ message: "Worker assigned to job", job });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  addWorker,
  manageWorkers,
  viewJobRequests,
  acceptJobRequest,
  rejectJobRequest,
  assignWorkerToJob,
};