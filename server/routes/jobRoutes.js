const express = require('express');
const router = express.Router();
const {
   createJob,
   getAllJobs,
   getJobById,
   updateJob,
   deleteJob,
   getOpenListings,
   getJobPricingTrends,
   getRecommendedWorkers,
   getPriceEstimate,
} = require('../controllers/jobController');

// GET /api/jobs - get all jobs
router.get('/', getAllJobs);

// POST /api/jobs - create a new job
router.post('/', createJob);

// GET /api/jobs/open-listings
router.get('/open-listings', getOpenListings);

// GET /api/jobs/pricing-trends
router.get('/pricing-trends', getJobPricingTrends);

// GET /api/jobs/price-estimate?keyword=plumbing
router.get('/price-estimate', getPriceEstimate);

// GET /api/jobs/:id/recommended-workers
router.get('/:id/recommended-workers', getRecommendedWorkers);

// GET /api/jobs/:id - get one job
router.get('/:id', getJobById);

// PUT /api/jobs/:id - update a job
router.put('/:id', updateJob);

// DELETE /api/jobs/:id - delete a job
router.delete('/:id', deleteJob);

module.exports = router;
