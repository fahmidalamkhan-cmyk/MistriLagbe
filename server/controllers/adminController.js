const User = require("../models/User");
const Job = require("../models/Job");

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Block a user
const blockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.blocked = true;
    await user.save();

    res.status(200).json({ message: "User blocked", user });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Remove a user
const removeUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Monitor all jobs
const monitorJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("customer", "name email")
      .populate("assignedWorker");
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Generate basic report
const generateReport = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const completedJobs = await Job.countDocuments({ status: "completed" });
    const pendingJobs = await Job.countDocuments({ status: "pending" });

    res.status(200).json({
      totalUsers,
      totalJobs,
      completedJobs,
      pendingJobs,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getAllUsers,
  blockUser,
  removeUser,
  monitorJobs,
  generateReport,
};