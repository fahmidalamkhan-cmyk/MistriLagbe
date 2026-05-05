import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function ViewJobs() {
   const [jobs, setJobs] = useState([])
   const [applying, setApplying] = useState({})
   const [loading, setLoading] = useState(true)
   const navigate = useNavigate()
   const token = localStorage.getItem('token')
   const workerId = localStorage.getItem('workerId')

   useEffect(() => {
       axios.get('http://localhost:5000/api/jobs/open-listings', {
           headers: { Authorization: `Bearer ${token}` }
       }).then(res => {
           setJobs(res.data)
           setLoading(false)
       }).catch(() => {
           alert('Failed to fetch jobs!')
           setLoading(false)
       })
   }, [])

   const handleApply = async (jobId) => {
       if (!workerId) return alert('Worker profile not found. Please log in again.')
       setApplying(p => ({ ...p, [jobId]: true }))
       try {
           await axios.post('http://localhost:5000/api/workers/apply-job', {
               jobId,
               workerId
           }, { headers: { Authorization: `Bearer ${token}` } })
           alert('Application submitted! The customer will be notified.')
           setJobs(prev => prev.map(j =>
               j._id === jobId
                   ? { ...j, applicants: [...(j.applicants || []), { _id: workerId }] }
                   : j
           ))
       } catch (err) {
           alert(err.response?.data?.message || 'Failed to apply!')
           setApplying(p => ({ ...p, [jobId]: false }))
       }
   }

   const alreadyApplied = (job) =>
       job.applicants?.some(a => (a._id || a).toString() === workerId)

   if (loading) return <p className="container mt-5">Loading available jobs...</p>

   return (
       <div className="container mt-5 mb-5">
           <div className="d-flex justify-content-between align-items-center mb-4">
               <h2 className="mb-0">Available Jobs</h2>
               <span className="badge bg-primary fs-6">{jobs.length} open</span>
           </div>

           {jobs.length === 0 ? (
               <div className="alert alert-info">No open jobs available right now. Check back later.</div>
           ) : (
               jobs.map(job => (
                   <div className="card mb-3 shadow-sm" key={job._id}>
                       <div className="card-body">
                           <div className="d-flex justify-content-between align-items-start mb-2">
                               <h5 className="mb-0">{job.title}</h5>
                               <span className="badge bg-warning text-dark">Open</span>
                           </div>

                           <p className="text-muted small mb-3">{job.description}</p>

                           <div className="row small text-muted mb-3">
                               <div className="col-sm-3"><strong>Location:</strong> {job.location}</div>
                               <div className="col-sm-3"><strong>Budget:</strong> {job.budget} tk</div>
                               <div className="col-sm-3"><strong>Duration:</strong> {job.duration}</div>
                               {job.startDate && (
                                   <div className="col-sm-3">
                                       <strong>Start:</strong> {new Date(job.startDate).toLocaleString()}
                                   </div>
                               )}
                           </div>

                           {job.postedBy?.name && (
                               <p className="small text-muted mb-3">
                                   <strong>Posted by:</strong> {job.postedBy.name}
                               </p>
                           )}

                           <div className="d-flex gap-2">
                               {alreadyApplied(job) ? (
                                   <span className="badge bg-success px-3 py-2">Applied ✓</span>
                               ) : (
                                   <button
                                       className="btn btn-primary btn-sm"
                                       onClick={() => handleApply(job._id)}
                                       disabled={applying[job._id]}>
                                       {applying[job._id] ? 'Applying...' : 'Apply'}
                                   </button>
                               )}
                               <button
                                   className="btn btn-outline-secondary btn-sm"
                                   onClick={() => navigate(`/job-details/${job._id}`)}>
                                   View Details
                               </button>
                           </div>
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

export default ViewJobs;
