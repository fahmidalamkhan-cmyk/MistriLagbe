import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function JobHistory() {
   const [jobs, setJobs] = useState([])
   const [reviews, setReviews] = useState({})
   const navigate = useNavigate()
   const token = localStorage.getItem('token')

   useEffect(() => {
       const fetchHistory = async () => {
           try {
               const workerId = localStorage.getItem('workerId')
               const res = await axios.get(`http://localhost:5000/api/workers/${workerId}/assigned-jobs`, {
                   headers: { Authorization: `Bearer ${token}` }
               })
               const completed = res.data.filter(job =>
                   job.status === 'completed' || job.status === 'closed'
               )
               setJobs(completed)

               // Fetch reviews for each completed job
               const reviewMap = {}
               await Promise.all(completed.map(async (job) => {
                   try {
                       const r = await axios.get(`http://localhost:5000/api/customer/reviews/job/${job._id}`, {
                           headers: { Authorization: `Bearer ${token}` }
                       })
                       if (r.data.length > 0) reviewMap[job._id] = r.data[0]
                   } catch (_) {}
               }))
               setReviews(reviewMap)
           } catch (err) {
               alert('Failed to fetch job history!')
           }
       }
       fetchHistory()
   }, [])

   const stars = (rating) => '⭐'.repeat(rating)

   return (
       <div className="container mt-5 mb-5">
           <h2>Job History</h2>
           {jobs.length === 0 ? (
               <p className="mt-3 text-muted">No completed jobs yet!</p>
           ) : (
               jobs.map(job => (
                   <div className="card mb-3 shadow-sm" key={job._id}>
                       <div className="card-body">
                           <div className="d-flex justify-content-between align-items-center mb-1">
                               <h5 className="mb-0">{job.title}</h5>
                               <span className="badge bg-success">{job.status}</span>
                           </div>
                           <p className="text-muted mb-1"><strong>Location:</strong> {job.location}</p>
                           <p className="text-muted mb-1"><strong>Budget:</strong> {job.budget} tk</p>
                           <p className="text-muted mb-2">
                               <strong>Payment:</strong>{' '}
                               {job.paymentDone
                                   ? <span className="badge bg-success">Paid</span>
                                   : <span className="badge bg-secondary">Pending</span>}
                           </p>

                           {/* Customer review */}
                           {reviews[job._id] ? (
                               <div className="border rounded p-3 bg-light">
                                   <h6>Customer Feedback</h6>
                                   <div className="d-flex justify-content-between">
                                       <strong>{reviews[job._id].customer?.name || 'Customer'}</strong>
                                       <span>{stars(reviews[job._id].rating)}</span>
                                   </div>
                                   {reviews[job._id].comment && (
                                       <p className="mb-0 mt-1 text-muted">{reviews[job._id].comment}</p>
                                   )}
                                   <small className="text-muted">
                                       {new Date(reviews[job._id].createdAt).toLocaleDateString()}
                                   </small>
                               </div>
                           ) : (
                               <p className="text-muted mb-0"><em>No review yet for this job.</em></p>
                           )}
                       </div>
                   </div>
               ))
           )}
           <button className="btn btn-secondary mt-2" onClick={() => navigate('/dashboard')}>
               Back to Dashboard
           </button>
       </div>
   )
}

export default JobHistory;
