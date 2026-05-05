const User = require("../models/User");
const Job = require("../models/Job");
const Complaint = require("../models/Complaint");

// Get all users with activity counts
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    // Count jobs posted per user (customers) and jobs completed per user (workers)
    const [postedAgg, completedAgg] = await Promise.all([
      Job.aggregate([{ $group: { _id: '$postedBy', count: { $sum: 1 } } }]),
      Job.aggregate([
        { $match: { status: { $in: ['completed', 'closed'] } } },
        { $group: { _id: '$assignedWorker', count: { $sum: 1 } } }
      ])
    ]);

    const postedMap = {};
    postedAgg.forEach(r => { postedMap[r._id?.toString()] = r.count; });
    const completedMap = {};
    completedAgg.forEach(r => { completedMap[r._id?.toString()] = r.count; });

    const result = users.map(u => ({
      ...u.toObject(),
      jobsPosted: postedMap[u._id.toString()] || 0,
      jobsCompleted: completedMap[u._id.toString()] || 0,
    }));

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Block or unblock a user
const blockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isBlocked = req.body.isBlocked ?? true;
    await user.save();

    const action = user.isBlocked ? 'blocked' : 'unblocked';
    res.status(200).json({ message: `User ${action}`, user });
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
      .populate("postedBy", "name email")
      .populate({ path: "assignedWorker", populate: { path: "user", select: "name" } })
      .sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Generate basic report
const generateReport = async (req, res) => {
  try {
    const [
      totalUsers, totalJobs,
      completedJobs, openJobs, acceptedJobs, declinedJobs,
      revenueAgg, usersByRole, topJobTypes
    ] = await Promise.all([
      User.countDocuments(),
      Job.countDocuments(),
      Job.countDocuments({ status: { $in: ['completed', 'closed'] } }),
      Job.countDocuments({ status: 'open' }),
      Job.countDocuments({ status: 'accepted' }),
      Job.countDocuments({ status: 'declined' }),
      Job.aggregate([
        { $match: { status: { $in: ['completed', 'closed'] } } },
        { $group: { _id: null, total: { $sum: '$budget' } } }
      ]),
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]),
      Job.aggregate([
        { $group: { _id: '$title', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ])
    ]);

    res.status(200).json({
      totalUsers,
      totalJobs,
      completedJobs,
      openJobs,
      acceptedJobs,
      declinedJobs,
      totalRevenue: revenueAgg[0]?.total || 0,
      usersByRole: usersByRole.reduce((acc, r) => { acc[r._id] = r.count; return acc; }, {}),
      topJobTypes: topJobTypes.map(t => ({ title: t._id, count: t.count })),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all complaints filed by customers
const getComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('customer', 'name email')
      .populate('worker')
      .populate('job', 'title')
      .sort({ createdAt: -1 });
    res.status(200).json(complaints);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Mark complaint as resolved
const resolveComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved' },
      { new: true }
    );
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });
    res.status(200).json({ message: "Complaint resolved", complaint });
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
  getComplaints,
  resolveComplaint,
};
