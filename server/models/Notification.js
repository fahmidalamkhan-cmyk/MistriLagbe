const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
   user_id: {
       type: mongoose.Schema.Types.ObjectId,
       ref: 'User',
       required: true
   },
   worker_id: {
       type: mongoose.Schema.Types.ObjectId,
       ref: 'Worker',
       default: null
   },
   job_id: {
       type: mongoose.Schema.Types.ObjectId,
       ref: 'Job',
       default: null
   },
   customer_id: {
       type: mongoose.Schema.Types.ObjectId,
       ref: 'User',
       default: null
   },
   is_read: {
       type: Boolean,
       default: false
   },
   message: {
       type: String,
       required: true
   },
   type: {
       type: String,
       enum: ['job_accepted', 'job_declined', 'hire_request', 'job_application', 'general'],
       default: 'general'
   },
   sent_date: {
       type: Date,
       default: Date.now
   }
});

const Notification = mongoose.model('Notification', NotificationSchema);
module.exports = Notification;
