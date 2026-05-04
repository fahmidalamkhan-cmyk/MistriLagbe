const mongoose= require('mongoose')

const WorkAssignmentSchema = new mongoose.Schema({

  job_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
},
 worker_id:
 {
     type: mongoose.Schema.Types.ObjectId,
     ref: 'User',
     required: true


 },
 contractor_id:
 {
   type: mongoose.Schema.Types.ObjectId,
   ref:'User',
   required: true
 },

status:
{
 type: String,
 enum: ['pending', 'ongoing', 'completed'],
 default: 'pending'

},
assignment_date: 
 { type: Date, 
    default: Date.now }




});
const work = mongoose.model('work',WorkAssignmentSchema );
module.exports = work;