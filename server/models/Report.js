const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({

    admin_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    type: {
        type: String,
        required: true
    },

    content: {
        type: String,
        required: true
    },

    generated_date: {
        type: Date,
        default: Date.now
    }

});

const Report = mongoose.model('Report', ReportSchema);
module.exports = Report;