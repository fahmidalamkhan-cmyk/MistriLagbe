const express = require('express');
const router = express.Router();
const {
  getMyWorkers,
  addWorker,
  removeWorker,
  updateWorkerProfile,
  getInbox,
  getAcceptedJobs,
  acceptOnly,
  assignWorker,
  acceptAndAssign,
  declineRequest,
  getAllContractors,
  getContractorProfile,
} = require('../controllers/contractorController');

router.get('/', getAllContractors);
router.get('/:id', getContractorProfile);
router.get('/workers/:contractorId', getMyWorkers);
router.put('/workers/:workerId/profile', updateWorkerProfile);
router.post('/workers/add', addWorker);
router.post('/workers/remove', removeWorker);
router.get('/inbox/:userId', getInbox);
router.get('/accepted-jobs/:contractorId', getAcceptedJobs);
router.post('/accept', acceptOnly);
router.post('/assign-worker', assignWorker);
router.post('/accept-assign', acceptAndAssign);
router.post('/decline', declineRequest);

module.exports = router;