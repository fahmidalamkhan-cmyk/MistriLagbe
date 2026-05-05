import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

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

function AssignWorker() {
   const [jobs, setJobs] = useState([])
   const [teamWorkers, setTeamWorkers] = useState([])
   const [selectedJob, setSelectedJob] = useState(null)
   const [selectedWorker, setSelectedWorker] = useState('')
   const [assigning, setAssigning] = useState(false)
   const navigate = useNavigate()
   const token = localStorage.getItem('token')
   const contractorId = localStorage.getItem('contractorId')

   useEffect(() => {
       if (!contractorId) { navigate('/login'); return }
       const fetchData = async () => {
           try {
               const [jobsRes, workersRes] = await Promise.all([
                   axios.get(`http://localhost:5000/api/contractors/accepted-jobs/${contractorId}`,
                       { headers: { Authorization: `Bearer ${token}` } }),
                   axios.get(`http://localhost:5000/api/contractors/workers/${contractorId}`,
                       { headers: { Authorization: `Bearer ${token}` } })
               ])
               const unassigned = jobsRes.data.filter(j => !j.assignedWorker)
               setJobs(unassigned)
               setTeamWorkers(workersRes.data)
           } catch {
               alert('Failed to fetch data!')
           }
       }
       fetchData()
   }, [])

   const handleAssign = async () => {
       if (!selectedJob) return alert('Please select a job.')
       if (!selectedWorker) return alert('Please select a worker.')
       setAssigning(true)
       try {
           await axios.post('http://localhost:5000/api/contractors/assign-worker', {
               jobId: selectedJob._id,
               workerId: selectedWorker,
               contractorId
           }, { headers: { Authorization: `Bearer ${token}` } })
           alert('Worker assigned successfully!')
           navigate('/view-requests')
       } catch (err) {
           alert(err.response?.data?.message || 'Failed to assign worker!')
       } finally {
           setAssigning(false)
       }
   }

   const matched = selectedJob && selectedWorker
       ? getMatchedSkills(selectedJob, teamWorkers.find(w => w._id === selectedWorker) || {})
       : []

   return (
       <div className="container mt-5 mb-5">
           <h2 className="mb-4">Assign Worker to Job</h2>

           {jobs.length === 0 ? (
               <div className="alert alert-info">
                   No accepted jobs are waiting for a worker assignment.{' '}
                   <button className="btn btn-link p-0" onClick={() => navigate('/view-requests')}>
                       Go to Hire Requests
                   </button>
               </div>
           ) : (
               <div className="row g-4">

                   {/* Left — job list */}
                   <div className="col-md-5">
                       <h6 className="fw-semibold mb-3">
                           Accepted Jobs — Pending Assignment ({jobs.length})
                       </h6>
                       {jobs.map(job => (
                           <div
                               key={job._id}
                               className={`card mb-2 p-3 ${selectedJob?._id === job._id ? 'border-primary border-2' : ''}`}
                               style={{ cursor: 'pointer' }}
                               onClick={() => { setSelectedJob(job); setSelectedWorker('') }}>
                               <h6 className="mb-1">{job.title}</h6>
                               <p className="text-muted small mb-1">{job.description}</p>
                               <div className="small text-muted">
                                   <span className="me-3">📍 {job.location}</span>
                                   <span className="me-3">💰 {job.budget} tk</span>
                                   <span>⏱ {job.duration}</span>
                               </div>
                               {job.postedBy?.name && (
                                   <p className="small text-muted mb-0 mt-1">
                                       Customer: {job.postedBy.name}
                                   </p>
                               )}
                           </div>
                       ))}
                   </div>

                   {/* Right — worker picker */}
                   <div className="col-md-7">
                       {!selectedJob ? (
                           <div className="alert alert-secondary">
                               Select a job on the left to see available workers.
                           </div>
                       ) : (
                           <>
                               <h6 className="fw-semibold mb-3">
                                   Select a worker for: <em>{selectedJob.title}</em>
                               </h6>

                               {teamWorkers.length === 0 ? (
                                   <div className="alert alert-warning">
                                       No workers in your team.{' '}
                                       <button className="btn btn-link p-0"
                                           onClick={() => navigate('/manage-workers')}>
                                           Add workers first.
                                       </button>
                                   </div>
                               ) : (
                                   teamWorkers.map(w => {
                                       const skillMatch = getMatchedSkills(selectedJob, w)
                                       const isSelected = selectedWorker === w._id
                                       return (
                                           <div
                                               key={w._id}
                                               className={`card mb-2 p-3 ${isSelected ? 'border-primary border-2 bg-primary bg-opacity-10' : ''}`}
                                               style={{ cursor: 'pointer' }}
                                               onClick={() => setSelectedWorker(w._id)}>
                                               <div className="d-flex justify-content-between align-items-start">
                                                   <div>
                                                       <span className="fw-semibold">{w.user?.name}</span>
                                                       <span className={`badge ms-2 ${w.availability === 'available' ? 'bg-success' : w.availability === 'on_leave' ? 'bg-secondary' : 'bg-warning text-dark'}`}>
                                                           {w.availability === 'available' ? 'Available' : w.availability === 'on_leave' ? 'On Leave' : 'Busy'}
                                                       </span>
                                                   </div>
                                                   <MatchBadge matched={skillMatch.length} total={w.skills?.length || 0} />
                                               </div>

                                               {w.skills?.length > 0 && (
                                                   <div className="mt-2">
                                                       {w.skills.map(skill => (
                                                           <span
                                                               key={skill}
                                                               className={`badge me-1 ${skillMatch.includes(skill) ? 'bg-success' : 'bg-light text-dark border'}`}
                                                               style={{ fontSize: '0.72rem' }}>
                                                               {skill}
                                                           </span>
                                                       ))}
                                                   </div>
                                               )}

                                               {w.certifications?.length > 0 && (
                                                   <p className="small text-muted mb-0 mt-1">
                                                       Certifications: {w.certifications.join(', ')}
                                                   </p>
                                               )}

                                               {skillMatch.length > 0 && (
                                                   <p className="small text-success mb-0 mt-1">
                                                       Matches: {skillMatch.join(', ')}
                                                   </p>
                                               )}
                                           </div>
                                       )
                                   })
                               )}

                               {selectedWorker && (
                                   <button
                                       className="btn btn-primary w-100 mt-3"
                                       onClick={handleAssign}
                                       disabled={assigning}>
                                       {assigning ? 'Assigning...' : 'Confirm Assignment'}
                                   </button>
                               )}
                           </>
                       )}
                   </div>
               </div>
           )}

           <button className="btn btn-secondary mt-4" onClick={() => navigate('/dashboard')}>
               Back to Dashboard
           </button>
       </div>
   )
}

export default AssignWorker;
