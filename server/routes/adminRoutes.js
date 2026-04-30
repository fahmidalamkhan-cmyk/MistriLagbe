const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  blockUser,
  removeUser,
  monitorJobs,
  generateReport,
} = require("../controllers/adminController");

router.get("/users", getAllUsers);
router.put("/users/:id/block", blockUser);
router.delete("/users/:id", removeUser);
router.get("/jobs", monitorJobs);
router.get("/reports", generateReport);

module.exports = router;