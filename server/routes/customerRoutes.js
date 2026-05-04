const express = require('express');
const router = express.Router();
const {
  sendHireRequest,
  getCustomerNotifications,
  markNotificationAsRead,
  getUnreadCount,
  getMyJobs,
  deleteJob,
  markWorkDone,
  markPaymentDone,
  submitReview,
  submitComplaint,
  getWorkerReviews,
  getJobReview,
  acceptApplicant,
  rejectApplicant,
} = require('../controllers/customerController');

router.post('/hire-request', sendHireRequest);
router.get('/notifications/:userId', getCustomerNotifications);
router.put('/notifications/:notificationId/read', markNotificationAsRead);
router.get('/notifications-count/:userId', getUnreadCount);

router.get('/my-jobs/:userId', getMyJobs);
router.delete('/jobs/:jobId', deleteJob);
router.put('/jobs/:jobId/mark-done', markWorkDone);
router.put('/jobs/:jobId/mark-payment', markPaymentDone);
router.post('/applicants/accept', acceptApplicant);
router.post('/applicants/reject', rejectApplicant);
router.post('/reviews', submitReview);
router.post('/complaints', submitComplaint);
router.get('/reviews/worker/:workerId', getWorkerReviews);
router.get('/reviews/job/:jobId', getJobReview);

module.exports = router;
