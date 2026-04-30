const express = require("express");
const router = express.Router();
const {
  addWorker,
  manageWorkers,
  viewJobRequests,
  acceptJobRequest,
  rejectJobRequest,
  assignWorkerToJob,
} = require("../controllers/contractorController");

router.post("/workers", addWorker);
router.get("/workers", manageWorkers);
router.get("/job-requests", viewJobRequests);
router.put("/job-requests/:id/accept", acceptJobRequest);
router.put("/job-requests/:id/reject", rejectJobRequest);
router.post("/assign-worker", assignWorkerToJob);

module.exports = router;