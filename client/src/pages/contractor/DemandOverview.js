import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function DemandOverview() {
   const [jobs, setJobs] = useState([])
   const [loading, setLoading] = useState(true)
   const [locationFilter, setLocationFilter] = useState('')
   const [search, setSearch] = useState('')
   const navigate = useNavigate()
   const token = localStorage.getItem('token')
   const contractorId = localStorage.getItem('contractorId')

   useEffect(() => {
       if (!contractorId) { navigate('/login'); return }
       axios.get('http://localhost:5000/api/jobs/open-listings',
           { headers: { Authorization: `Bearer ${token}` } })
           .then(res => setJobs(res.data))
           .catch(() => alert('Failed to load jobs!'))
           .finally(() => setLoading(false))
   }, [])

   const locations = [...new Set(jobs.map(j => j.location).filter(Boolean))].sort()

   const filtered = jobs.filter(j => {
       const text = `${j.title} ${j.description}`.toLowerCase()
       const matchSearch = !search || text.includes(search.toLowerCase())
       const matchLocation = !locationFilter || j.location === locationFilter
       return matchSearch && matchLocation
   })

   const avgBudget = filtered.length
       ? Math.round(filtered.reduce((sum, j) => sum + (j.budget || 0), 0) / filtered.length)
       : 0

   const topLocations = Object.entries(
       jobs.reduce((acc, j) => { if (j.location) acc[j.location] = (acc[j.location] || 0) + 1; return acc }, {})
   ).sort((a, b) => b[1] - a[1]).slice(0, 5)

   return (
       <div className="container mt-5 mb-5">
           <h2 className="mb-1">Market Demand Overview</h2>
           <p className="text-muted mb-4">Open jobs currently available in the market.</p>

           {/* Summary stats */}
           <div className="row g-3 mb-4">
               <div className="col-sm-4">
                   <div className="card text-center p-3 border-primary">
                       <h3 className="mb-0 text-primary">{jobs.length}</h3>
                       <p className="text-muted small mb-0">Total Open Jobs</p>
                   </div>
               </div>
               <div className="col-sm-4">
                   <div className="card text-center p-3 border-success">
                       <h3 className="mb-0 text-success">{avgBudget.toLocaleString()} tk</h3>
                       <p className="text-muted small mb-0">Avg Budget (filtered)</p>
                   </div>
               </div>
               <div className="col-sm-4">
                   <div className="card text-center p-3 border-warning">
                       <h3 className="mb-0 text-warning">{locations.length}</h3>
                       <p className="text-muted small mb-0">Locations Active</p>
                   </div>
               </div>
           </div>

           <div className="row g-4">
               {/* Left — filters + top locations */}
               <div className="col-md-3">
                   <div className="card p-3 mb-3">
                       <h6 className="fw-semibold mb-3">Filters</h6>
                       <label className="form-label small fw-semibold">Search</label>
                       <input
                           type="text"
                           className="form-control form-control-sm mb-3"
                           placeholder="Keyword..."
                           value={search}
                           onChange={e => setSearch(e.target.value)}
                       />
                       <label className="form-label small fw-semibold">Location</label>
                       <select
                           className="form-select form-select-sm"
                           value={locationFilter}
                           onChange={e => setLocationFilter(e.target.value)}>
                           <option value="">All locations</option>
                           {locations.map(l => <option key={l} value={l}>{l}</option>)}
                       </select>
                       {(search || locationFilter) && (
                           <button
                               className="btn btn-outline-secondary btn-sm mt-2 w-100"
                               onClick={() => { setSearch(''); setLocationFilter('') }}>
                               Clear filters
                           </button>
                       )}
                   </div>

                   {topLocations.length > 0 && (
                       <div className="card p-3">
                           <h6 className="fw-semibold mb-3">Top Locations</h6>
                           {topLocations.map(([loc, count]) => (
                               <div key={loc} className="d-flex justify-content-between align-items-center mb-2">
                                   <button
                                       className="btn btn-link btn-sm p-0 text-start"
                                       onClick={() => setLocationFilter(loc === locationFilter ? '' : loc)}>
                                       {loc}
                                   </button>
                                   <span className="badge bg-secondary">{count}</span>
                               </div>
                           ))}
                       </div>
                   )}
               </div>

               {/* Right — job list */}
               <div className="col-md-9">
                   <p className="text-muted small mb-3">
                       Showing {filtered.length} of {jobs.length} jobs
                       {(search || locationFilter) && ' (filtered)'}
                   </p>

                   {loading ? (
                       <p className="text-muted">Loading...</p>
                   ) : filtered.length === 0 ? (
                       <div className="alert alert-info">No open jobs match your filters.</div>
                   ) : (
                       filtered.map(job => (
                           <div className="card mb-3 shadow-sm" key={job._id}>
                               <div className="card-body">
                                   <div className="d-flex justify-content-between align-items-start">
                                       <h6 className="mb-1 fw-semibold">{job.title}</h6>
                                       <span className="badge bg-primary ms-2 flex-shrink-0">
                                           {job.budget?.toLocaleString()} tk
                                       </span>
                                   </div>
                                   <p className="text-muted small mb-2">{job.description}</p>
                                   <div className="d-flex flex-wrap gap-3 small text-muted">
                                       <span>📍 {job.location}</span>
                                       <span>⏱ {job.duration}</span>
                                       {job.startDate && (
                                           <span>📅 {new Date(job.startDate).toLocaleDateString()}</span>
                                       )}
                                       {job.postedBy?.name && (
                                           <span>👤 {job.postedBy.name}</span>
                                       )}
                                   </div>
                               </div>
                           </div>
                       ))
                   )}
               </div>
           </div>

           <button className="btn btn-secondary mt-3" onClick={() => navigate('/dashboard')}>
               Back to Dashboard
           </button>
       </div>
   )
}

export default DemandOverview;
