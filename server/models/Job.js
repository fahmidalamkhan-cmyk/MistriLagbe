const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    budget: {
        type: Number,
        required: true
    },
    duration: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['open', 'accepted', 'ongoing', 'completed', 'declined', 'closed'],
        default: 'open'
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    assignedWorker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Worker',
        default: null
    },
    applicants: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Worker'
        }
    ],
    startDate: {
        type: Date,
        default: null
    },
    workDone: {
        type: Boolean,
        default: false
    },
    paymentDone: {
        type: Boolean,
        default: false
    },
    reviewId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Review',
        default: null
    },
    complaintId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Complaint',
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Job = mongoose.model('Job', JobSchema);
module.exports = Job;
