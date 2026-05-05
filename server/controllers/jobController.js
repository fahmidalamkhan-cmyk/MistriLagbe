const Job = require('../models/Job');
const Worker = require('../models/Worker');
const Review = require('../models/Review');

const createJob = async (req, res) => {
  try {
    const { title, description, location, budget, duration, startDate, postedBy } = req.body;
    const job = new Job({
      title, description, location, budget, duration,
      startDate: startDate || null,
      postedBy
    });
    await job.save();
    res.status(201).json({ message: 'Job posted successfully!', job });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().populate('postedBy', 'name email').sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.status(200).json(job);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.status(200).json({ message: 'Job updated successfully!', job });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.status(200).json({ message: 'Job deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getOpenListings = async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'open' })
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getJobPricingTrends = async (req, res) => {
  try {
    const { keyword, location } = req.query;
    const match = {};
    if (keyword) match.title = { $regex: keyword, $options: 'i' };
    if (location) match.location = { $regex: location, $options: 'i' };

    const trends = await Job.aggregate([
      { $match: match },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          jobCount: { $sum: 1 },
          totalBudget: { $sum: '$budget' },
          avgBudget: { $avg: '$budget' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          month: {
            $concat: [
              { $arrayElemAt: [['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], { $subtract: ['$_id.month', 1] }] },
              ' ',
              { $toString: '$_id.year' }
            ]
          },
          jobCount: 1,
          totalBudget: { $round: ['$totalBudget', 0] },
          avgBudget: { $round: ['$avgBudget', 0] }
        }
      }
    ]);

    res.status(200).json(trends);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getRecommendedWorkers = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const jobKeywords = [
      ...job.title.toLowerCase().split(/\s+/),
      ...job.description.toLowerCase().split(/\s+/)
    ].filter(w => w.length > 2);

    const workers = await Worker.find({ availability: 'available' })
      .populate('user', 'name email');

    const workerIds = workers.map(w => w._id);
    const ratings = await Review.aggregate([
      { $match: { worker: { $in: workerIds } } },
      { $group: { _id: '$worker', avgRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }
    ]);
    const ratingMap = {};
    ratings.forEach(r => { ratingMap[r._id.toString()] = r; });

    const scored = workers.map(w => {
      const matchedSkills = w.skills.filter(skill =>
        jobKeywords.some(kw =>
          skill.toLowerCase().includes(kw) || kw.includes(skill.toLowerCase())
        )
      );
      const ratingData = ratingMap[w._id.toString()] || { avgRating: 0, reviewCount: 0 };
      return {
        ...w.toObject(),
        avgRating: ratingData.avgRating,
        reviewCount: ratingData.reviewCount,
        matchedSkills,
        score: matchedSkills.length * 3 + ratingData.avgRating
      };
    });

    scored.sort((a, b) => b.score - a.score);
    res.status(200).json(scored);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getPriceEstimate = async (req, res) => {
  try {
    const { keyword } = req.query;
    if (!keyword) return res.status(400).json({ message: 'keyword is required' });

    const jobs = await Job.find({ title: { $regex: keyword, $options: 'i' } });
    if (jobs.length === 0) return res.status(200).json({ source: 'none' });

    const budgets = jobs.map(j => j.budget);
    const min = Math.min(...budgets);
    const max = Math.max(...budgets);
    const avg = Math.round(budgets.reduce((s, b) => s + b, 0) / budgets.length);

    res.status(200).json({ min, max, avg, count: jobs.length, source: 'historical' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getOpenListings,
  getJobPricingTrends,
  getRecommendedWorkers,
  getPriceEstimate,
};
