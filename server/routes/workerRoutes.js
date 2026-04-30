const express = require("express");
const router = express.Router();
const {
  getAllWorkers,
  getWorkerById,
  acceptJob,
  declineJob,
  updateAvailability,
  getJobHistory,
} = require("../controllers/workerController");

router.get("/", getAllWorkers);
router.get("/:id", getWorkerById);
router.put("/:id/availability", updateAvailability);
router.get("/:id/job-history", getJobHistory);
router.put("/:id/accept-job", acceptJob);
router.put("/:id/decline-job", declineJob);

module.exports = router;