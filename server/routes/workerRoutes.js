const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/workerController");

router.get("/", getAllWorkers);
router.get("/inbox/:userId", getWorkerInbox);
router.get("/compare", compareWorkers);
router.get("/:id", getWorkerById);
router.put("/:id/profile", updateProfile);
router.put("/:id/availability", updateAvailability);
router.get("/:id/job-history", getJobHistory);
router.get("/:id/assigned-jobs", getAssignedJobs);
router.put("/:id/accept-job", acceptJob);
router.put("/:id/decline-job", declineJob);
router.post("/apply-job", applyForJob);

module.exports = router;