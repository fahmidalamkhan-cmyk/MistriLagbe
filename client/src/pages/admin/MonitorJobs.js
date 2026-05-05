import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const STATUS_META = {
   open:      { label: 'Open',      badge: 'bg-secondary' },
   accepted:  { label: 'Accepted',  badge: 'bg-primary' },
   completed: { label: 'Completed', badge: 'bg-success' },
   closed:    { label: 'Closed',    badge: 'bg-success' },
   declined:  { label: 'Declined',  badge: 'bg-danger' },
};

function MonitorJobs() {
   const [jobs, setJobs] = useState([])
   const [statusFilter, setStatusFilter] = useState('all')
   const [loading, setLoading] = useState(true)
   const navigate = useNavigate()
   const token = localStorage.getItem('token')

   useEffect(() => {
       axios.get('http://localhost:5000/api/admin/jobs',
           { headers: { Authorization: `Bearer ${token}` } })
           .then(res => setJobs(res.data))
           .catch(() => alert('Failed to fetch jobs!'))
           .finally(() => setLoading(false))
   }, [])

   const counts = jobs.reduce((acc, j) => {
       acc[j.status] = (acc[j.status] || 0) + 1
       return acc
   }, {})

   const filtered = statusFilter === 'all' ? jobs : jobs.filter(j => j.status === statusFilter)

   return (
       <div className="container mt-5 mb-5">
           <h2 className="mb-4">Monitor Jobs</h2>

           {/* Summary pills */}
           <div className="d-flex flex-wrap gap-2 mb-4">
               <button
                   className={`btn btn-sm ${statusFilter === 'all' ? 'btn-dark' : 'btn-outline-secondary'}`}
                   onClick={() => setStatusFilter('all')}>
                   All <span className="badge bg-light text-dark ms-1">{jobs.length}</span>
               </button>
               {Object.entries(STATUS_META).map(([status, meta]) => (
                   counts[status] > 0 && (
                       <button
                           key={status}
                           className={`btn btn-sm ${statusFilter === status ? 'btn-dark' : 'btn-outline-secondary'}`}
                           onClick={() => setStatusFilter(status)}>
                           {meta.label}{' '}
                           <span className={`badge ms-1 ${meta.badge}`}>{counts[status] || 0}</span>
                       </button>
                   )
               ))}
           </div>

           {loading ? (
               <p className="text-muted">Loading...</p>
           ) : filtered.length === 0 ? (
               <div className="alert alert-info">No jobs match this filter.</div>
           ) : (
               <div className="table-responsive">
                   <table className="table table-bordered table-hover align-middle">
                       <thead className="table-dark">
                           <tr>
                               <th>Job Title</th>
                               <th>Status</th>
                               <th>Location</th>
                               <th>Budget</th>
                               <th>Customer</th>
                               <th>Assigned Worker</th>
                               <th>Posted</th>
                           </tr>
                       </thead>
                       <tbody>
                           {filtered.map(job => (
                               <tr key={job._id}>
                                   <td className="fw-semibold">{job.title}</td>
                                   <td>
                                       <span className={`badge ${STATUS_META[job.status]?.badge || 'bg-secondary'}`}>
                                           {STATUS_META[job.status]?.label || job.status}
                                       </span>
                                   </td>
                                   <td className="small">{job.location}</td>
                                   <td className="small">{job.budget?.toLocaleString()} tk</td>
                                   <td className="small">{job.postedBy?.name || '—'}</td>
                                   <td className="small">{job.assignedWorker?.user?.name || <span className="text-muted">Unassigned</span>}</td>
                                   <td className="small text-muted">
                                       {new Date(job.createdAt).toLocaleDateString()}
                                   </td>
                               </tr>
                           ))}
                       </tbody>
                   </table>
               </div>
           )}

           <button className="btn btn-secondary mt-3" onClick={() => navigate('/dashboard')}>
               Back to Dashboard
           </button>
       </div>
   )
}

export default MonitorJobs;
