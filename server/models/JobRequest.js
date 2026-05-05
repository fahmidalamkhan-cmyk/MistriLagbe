const mongoose = require('mongoose');

const JobSchemaRequest = new mongoose.Schema({
   job_id: {
       type: mongoose.Schema.Types.ObjectId, ref: 'Job'
   },
   contractor_id: {
        type: mongoose.Schema.Types.ObjectId, ref: 'User'
   },
   status: {
       type: String,
       enum: ['pending', 'accepted', 'rejected'],
       default: 'pending'
   },
   request_date: {
       type: Date,
       default: Date.now
   }
});

const JobRequest = mongoose.model('JobRequest', JobSchemaRequest)
module.exports = JobRequest
