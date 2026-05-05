const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  blockUser,
  removeUser,
  monitorJobs,
  generateReport,
  getComplaints,
  resolveComplaint,
} = require("../controllers/adminController");

router.get("/users", getAllUsers);
router.put("/users/:id/block", blockUser);
router.delete("/users/:id", removeUser);
router.get("/jobs", monitorJobs);
router.get("/reports", generateReport);
router.get("/complaints", getComplaints);
router.put("/complaints/:id/resolve", resolveComplaint);

module.exports = router;
