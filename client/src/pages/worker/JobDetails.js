import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

function JobDetails() {
   const [job, setJob] = useState(null)
   const navigate = useNavigate()
   const { id } = useParams()
   const token = localStorage.getItem('token')
   const workerId = localStorage.getItem('workerId')
   const [applying, setApplying] = useState(false)
   const [applied, setApplied] = useState(false)

   useEffect(() => {
       axios.get(`http://localhost:5000/api/jobs/${id}`, {
           headers: { Authorization: `Bearer ${token}` }
       }).then(res => {
           setJob(res.data)
           const already = res.data.applicants?.some(a => (a._id || a).toString() === workerId)
           setApplied(already)
       }).catch(() => alert('Failed to fetch job!'))
   }, [id])

   const handleApply = async () => {
       if (!workerId) return alert('Worker profile not found. Please log in again.')
       setApplying(true)
       try {
           await axios.post('http://localhost:5000/api/workers/apply-job', {
               jobId: id,
               workerId
           }, { headers: { Authorization: `Bearer ${token}` } })
           alert('Application submitted! The customer will be notified.')
           setApplied(true)
       } catch (err) {
           alert(err.response?.data?.message || 'Failed to apply!')
       } finally {
           setApplying(false)
       }
   }

   if (!job) return <p className="container mt-5">Loading...</p>

   return (
       <div className="container mt-5 mb-5">
           <div className="row justify-content-center">
               <div className="col-md-7">
                   <div className="card shadow-sm">
                       <div className="card-body p-4">
                           <div className="d-flex justify-content-between align-items-start mb-3">
                               <h3 className="mb-0">{job.title}</h3>
                               <span className="badge bg-warning text-dark">Open</span>
                           </div>

                           <p className="text-muted mb-4">{job.description}</p>

                           <div className="row mb-3">
                               <div className="col-sm-6 mb-2">
                                   <strong>Location:</strong> {job.location}
                               </div>
                               <div className="col-sm-6 mb-2">
                                   <strong>Budget:</strong> {job.budget} tk
                               </div>
                               <div className="col-sm-6 mb-2">
                                   <strong>Duration:</strong> {job.duration}
                               </div>
                               {job.startDate && (
                                   <div className="col-sm-6 mb-2">
                                       <strong>Start:</strong> {new Date(job.startDate).toLocaleString()}
                                   </div>
                               )}
                           </div>

                           <div className="d-flex gap-2 mt-4">
                               {applied ? (
                                   <span className="badge bg-success px-3 py-2 fs-6">Applied ✓</span>
                               ) : (
                                   <button
                                       className="btn btn-primary"
                                       onClick={handleApply}
                                       disabled={applying}>
                                       {applying ? 'Applying...' : 'Apply for this Job'}
                                   </button>
                               )}
                               <button
                                   className="btn btn-secondary"
                                   onClick={() => navigate('/view-jobs')}>
                                   Back to Jobs
                               </button>
                           </div>
                       </div>
                   </div>
               </div>
           </div>
       </div>
   )
}

export default JobDetails;
