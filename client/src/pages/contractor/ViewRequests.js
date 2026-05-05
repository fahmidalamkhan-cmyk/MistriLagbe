import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// Returns skills from the worker that match keywords in the job title/description
function getMatchedSkills(job, worker) {
   if (!worker.skills?.length) return []
   const jobText = `${job?.title || ''} ${job?.description || ''}`.toLowerCase()
   return worker.skills.filter(skill =>
       jobText.includes(skill.toLowerCase()) ||
       skill.toLowerCase().split(' ').some(word => word.length > 3 && jobText.includes(word))
   )
}

function MatchBadge({ matched, total }) {
   if (total === 0) return <span className="badge bg-secondary">No skills listed</span>
   if (matched === 0) return <span className="badge bg-light text-dark border">No match</span>
   if (matched >= 2 || matched === total) return <span className="badge bg-success">Strong match</span>
   return <span className="badge bg-warning text-dark">Partial match</span>
}

function WorkerPicker({ job, workers, selectedId, onSelect }) {
   if (workers.length === 0) return (
       <p className="text-warning small mb-0">No workers in your team.</p>
   )
   return (
       <div className="mt-3">
           <p className="fw-semibold small mb-2">Select a worker to assign:</p>
           <div className="row g-2">
               {workers.map(w => {
                   const matched = getMatchedSkills(job, w)
                   const isSelected = selectedId === w._id
                   return (
                       <div className="col-md-6" key={w._id}>
                           <div
                               className={`p-2 rounded border cursor-pointer ${isSelected ? 'border-primary bg-primary bg-opacity-10' : 'border-secondary-subtle'}`}
                               style={{ cursor: 'pointer' }}
                               onClick={() => onSelect(w._id)}>
                               <div className="d-flex justify-content-between align-items-start">
                                   <div>
                                       <span className="fw-semibold small">{w.user?.name}</span>
                                       <span className={`badge ms-2 ${w.availability === 'available' ? 'bg-success' : w.availability === 'on_leave' ? 'bg-secondary' : 'bg-warning text-dark'}`} style={{ fontSize: '0.65rem' }}>
                                           {w.availability === 'available' ? 'Available' : w.availability === 'on_leave' ? 'On Leave' : 'Busy'}
                                       </span>
                                   </div>
                                   <MatchBadge matched={matched.length} total={w.skills?.length || 0} />
                               </div>
                               {w.skills?.length > 0 && (
                                   <p className="mb-0 mt-1" style={{ fontSize: '0.75rem' }}>
                                       {w.skills.map(skill => (
                                           <span
                                               key={skill}
                                               className={`badge me-1 ${matched.includes(skill) ? 'bg-success' : 'bg-light text-dark border'}`}
                                               style={{ fontSize: '0.7rem' }}>
                                               {skill}
                                           </span>
                                       ))}
                                   </p>
                               )}
                               {matched.length > 0 && (
                                   <p className="mb-0 mt-1 text-success" style={{ fontSize: '0.72rem' }}>
                                       Matches: {matched.join(', ')}
                                   </p>
                               )}
                           </div>
                       </div>
                   )
               })}
           </div>
       </div>
   )
}

function ViewRequests() {
   const [notifications, setNotifications] = useState([])
   const [acceptedJobs, setAcceptedJobs] = useState([])
   const [teamWorkers, setTeamWorkers] = useState([])
   const [selectedWorker, setSelectedWorker] = useState({})
   const [decliningId, setDecliningId] = useState(null)
   const [declineReason, setDeclineReason] = useState({})
   const navigate = useNavigate()
   const token = localStorage.getItem('token')
   const userId = localStorage.getItem('userId')
   const contractorId = localStorage.getItem('contractorId')

   const fetchData = async () => {
       try {
           const [inboxRes, teamRes, acceptedRes] = await Promise.all([
               axios.get(`http://localhost:5000/api/contractors/inbox/${userId}`,
                   { headers: { Authorization: `Bearer ${token}` } }),
               axios.get(`http://localhost:5000/api/contractors/workers/${contractorId}`,
                   { headers: { Authorization: `Bearer ${token}` } }),
               axios.get(`http://localhost:5000/api/contractors/accepted-jobs/${contractorId}`,
                   { headers: { Authorization: `Bearer ${token}` } })
           ])
           setNotifications(inboxRes.data)
           setTeamWorkers(teamRes.data)
           setAcceptedJobs(acceptedRes.data)
       } catch {
           alert('Failed to load requests!')
       }
   }

   useEffect(() => {
       if (!contractorId) { navigate('/login'); return }
       fetchData()
   }, [])

   const handleAcceptOnly = async (n) => {
       try {
           await axios.post('http://localhost:5000/api/contractors/accept', {
               notificationId: n._id,
               jobId: n.job_id?._id,
               contractorId
           }, { headers: { Authorization: `Bearer ${token}` } })
           fetchData()
       } catch (err) {
           alert(err.response?.data?.message || 'Failed to accept!')
       }
   }

   const handleAcceptAndAssign = async (n) => {
       const workerId = selectedWorker[n._id]
       if (!workerId) return alert('Please select a worker to assign.')
       try {
           await axios.post('http://localhost:5000/api/contractors/accept-assign', {
               notificationId: n._id,
               jobId: n.job_id?._id,
               assignedWorkerId: workerId,
               contractorId
           }, { headers: { Authorization: `Bearer ${token}` } })
           fetchData()
       } catch (err) {
           alert(err.response?.data?.message || 'Failed to accept!')
       }
   }

   const handleAssignWorker = async (jobId) => {
       const workerId = selectedWorker[jobId]
       if (!workerId) return alert('Please select a worker to assign.')
       try {
           await axios.post('http://localhost:5000/api/contractors/assign-worker', {
               jobId,
               workerId,
               contractorId
           }, { headers: { Authorization: `Bearer ${token}` } })
           alert('Worker assigned!')
           fetchData()
       } catch (err) {
           alert(err.response?.data?.message || 'Failed to assign!')
       }
   }

   const handleDeclineConfirm = async (n) => {
       const reason = declineReason[n._id] || ''
       try {
           await axios.post('http://localhost:5000/api/contractors/decline', {
               notificationId: n._id,
               jobId: n.job_id?._id,
               reason
           }, { headers: { Authorization: `Bearer ${token}` } })
           setDecliningId(null)
           fetchData()
       } catch {
           alert('Failed to decline!')
       }
   }

   const pending = notifications.filter(n => !n.is_read)
   const past = notifications.filter(n => n.is_read)
   const unassigned = acceptedJobs.filter(j => !j.assignedWorker)
   const assigned = acceptedJobs.filter(j => j.assignedWorker)

   return (
       <div className="container mt-5 mb-5">
           <h2 className="mb-4">Hire Requests</h2>

           {/* — Pending requests — */}
           <h5 className="mb-3">
               Pending <span className="badge bg-danger ms-1">{pending.length}</span>
           </h5>

           {pending.length === 0 ? (
               <div className="alert alert-info mb-4">No pending hire requests.</div>
           ) : (
               pending.map(n => {
                   const job = n.job_id
                   const isDeclining = decliningId === n._id
                   return (
                       <div className="card mb-3 shadow-sm border-start border-primary border-3" key={n._id}>
                           <div className="card-body">
                               <h5 className="mb-1">{job?.title}</h5>
                               <p className="text-muted small mb-2">{job?.description}</p>
                               <div className="row small text-muted mb-2">
                                   <div className="col-sm-3"><strong>Location:</strong> {job?.location}</div>
                                   <div className="col-sm-3"><strong>Budget:</strong> {job?.budget} tk</div>
                                   <div className="col-sm-3"><strong>Duration:</strong> {job?.duration}</div>
                                   {job?.startDate && (
                                       <div className="col-sm-3">
                                           <strong>Start:</strong> {new Date(job.startDate).toLocaleString()}
                                       </div>
                                   )}
                               </div>
                               {n.customer_id && (
                                   <p className="small text-muted mb-2">
                                       <strong>Customer:</strong> {n.customer_id.name} ({n.customer_id.email})
                                   </p>
                               )}

                               {!isDeclining && (
                                   <>
                                       {/* Worker picker with skill match */}
                                       <WorkerPicker
                                           job={job}
                                           workers={teamWorkers}
                                           selectedId={selectedWorker[n._id]}
                                           onSelect={id => setSelectedWorker(p => ({ ...p, [n._id]: id }))}
                                       />

                                       <div className="d-flex gap-2 mt-3 flex-wrap">
                                           <button className="btn btn-success btn-sm"
                                               onClick={() => handleAcceptOnly(n)}>
                                               Accept (assign later)
                                           </button>
                                           <button className="btn btn-primary btn-sm"
                                               onClick={() => handleAcceptAndAssign(n)}>
                                               Accept &amp; Assign
                                           </button>
                                           <button className="btn btn-outline-danger btn-sm"
                                               onClick={() => setDecliningId(n._id)}>
                                               Decline
                                           </button>
                                       </div>
                                   </>
                               )}

                               {isDeclining && (
                                   <div className="border border-danger rounded p-3 bg-light mt-2">
                                       <p className="mb-2 fw-semibold text-danger small">Decline this request?</p>
                                       <textarea
                                           className="form-control form-control-sm mb-2"
                                           rows={2}
                                           placeholder="Optional: provide a reason for the customer..."
                                           value={declineReason[n._id] || ''}
                                           onChange={e => setDeclineReason(p => ({ ...p, [n._id]: e.target.value }))}
                                       />
                                       <div className="d-flex gap-2">
                                           <button className="btn btn-danger btn-sm"
                                               onClick={() => handleDeclineConfirm(n)}>
                                               Confirm Decline
                                           </button>
                                           <button className="btn btn-secondary btn-sm"
                                               onClick={() => setDecliningId(null)}>
                                               Cancel
                                           </button>
                                       </div>
                                   </div>
                               )}
                           </div>
                       </div>
                   )
               })
           )}

           {/* — Accepted — worker not yet assigned — */}
           {unassigned.length > 0 && (
               <>
                   <h5 className="mb-3 mt-4">
                       Accepted — Pending Assignment{' '}
                       <span className="badge bg-warning text-dark ms-1">{unassigned.length}</span>
                   </h5>
                   {unassigned.map(job => (
                       <div className="card mb-3 shadow-sm border-start border-warning border-3" key={job._id}>
                           <div className="card-body">
                               <h5 className="mb-1">{job.title}</h5>
                               <p className="text-muted small mb-2">{job.description}</p>
                               <div className="row small text-muted mb-2">
                                   <div className="col-sm-3"><strong>Location:</strong> {job.location}</div>
                                   <div className="col-sm-3"><strong>Budget:</strong> {job.budget} tk</div>
                                   <div className="col-sm-3"><strong>Duration:</strong> {job.duration}</div>
                               </div>
                               {job.postedBy?.name && (
                                   <p className="small text-muted mb-2">
                                       <strong>Customer:</strong> {job.postedBy.name}
                                   </p>
                               )}
                               <WorkerPicker
                                   job={job}
                                   workers={teamWorkers}
                                   selectedId={selectedWorker[job._id]}
                                   onSelect={id => setSelectedWorker(p => ({ ...p, [job._id]: id }))}
                               />
                               <button
                                   className="btn btn-primary btn-sm mt-3"
                                   onClick={() => handleAssignWorker(job._id)}>
                                   Assign Worker
                               </button>
                           </div>
                       </div>
                   ))}
               </>
           )}

           {/* — Accepted & assigned — */}
           {assigned.length > 0 && (
               <>
                   <h5 className="mb-3 mt-4 text-muted">Accepted &amp; Assigned</h5>
                   {assigned.map(job => (
                       <div className="card mb-2 shadow-sm opacity-75" key={job._id}>
                           <div className="card-body py-2 d-flex justify-content-between align-items-center">
                               <span className="fw-semibold">{job.title}</span>
                               <span className="badge bg-success">Assigned</span>
                           </div>
                       </div>
                   ))}
               </>
           )}

           {/* — Past requests — */}
           {past.length > 0 && (
               <>
                   <h5 className="mb-3 mt-4 text-muted">Past Requests</h5>
                   {past.map(n => (
                       <div className="card mb-2 shadow-sm opacity-75" key={n._id}>
                           <div className="card-body py-2">
                               <span className="fw-semibold">{n.job_id?.title}</span>
                               <span className="text-muted small ms-2">— {n.message}</span>
                           </div>
                       </div>
                   ))}
               </>
           )}

           <button className="btn btn-secondary mt-3" onClick={() => navigate('/dashboard')}>
               Back to Dashboard
           </button>
       </div>
   )
}

export default ViewRequests;
