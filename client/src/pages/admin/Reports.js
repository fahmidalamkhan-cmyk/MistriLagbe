import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Reports() {
   const [stats, setStats] = useState(null)
   const [complaints, setComplaints] = useState([])
   const navigate = useNavigate()
   const token = localStorage.getItem('token')

   useEffect(() => {
       Promise.all([
           axios.get('http://localhost:5000/api/admin/reports', { headers: { Authorization: `Bearer ${token}` } }),
           axios.get('http://localhost:5000/api/admin/complaints', { headers: { Authorization: `Bearer ${token}` } })
       ]).then(([statsRes, complaintsRes]) => {
           setStats(statsRes.data)
           setComplaints(complaintsRes.data)
       }).catch(() => alert('Failed to fetch reports!'))
   }, [])

   const handleResolve = async (id) => {
       try {
           await axios.put(`http://localhost:5000/api/admin/complaints/${id}/resolve`, {},
               { headers: { Authorization: `Bearer ${token}` } })
           setComplaints(prev => prev.map(c => c._id === id ? { ...c, status: 'resolved' } : c))
       } catch {
           alert('Failed to resolve complaint!')
       }
   }

   return (
       <div className="container mt-5 mb-5">
           <h2 className="mb-4">Admin Reports</h2>

           {stats && (
               <>
                   {/* Key metrics */}
                   <h5 className="mb-3">Platform Overview</h5>
                   <div className="row g-3 mb-4">
                       <div className="col-sm-6 col-md-3">
                           <div className="card text-center p-3 bg-primary text-white h-100">
                               <h3 className="mb-0">{stats.totalUsers}</h3>
                               <p className="mb-0 small">Total Users</p>
                           </div>
                       </div>
                       <div className="col-sm-6 col-md-3">
                           <div className="card text-center p-3 bg-secondary text-white h-100">
                               <h3 className="mb-0">{stats.totalJobs}</h3>
                               <p className="mb-0 small">Total Jobs</p>
                           </div>
                       </div>
                       <div className="col-sm-6 col-md-3">
                           <div className="card text-center p-3 bg-success text-white h-100">
                               <h3 className="mb-0">{stats.completedJobs}</h3>
                               <p className="mb-0 small">Completed Jobs</p>
                           </div>
                       </div>
                       <div className="col-sm-6 col-md-3">
                           <div className="card text-center p-3 bg-warning text-dark h-100">
                               <h3 className="mb-0">{stats.totalRevenue.toLocaleString()} tk</h3>
                               <p className="mb-0 small">Total Revenue</p>
                           </div>
                       </div>
                   </div>

                   {/* Job status breakdown + user breakdown */}
                   <div className="row g-4 mb-5">
                       <div className="col-md-6">
                           <div className="card p-4 h-100">
                               <h6 className="fw-semibold mb-3">Jobs by Status</h6>
                               <table className="table table-sm mb-0">
                                   <tbody>
                                       {[
                                           ['Open',     stats.openJobs,     'bg-secondary'],
                                           ['Accepted', stats.acceptedJobs, 'bg-primary'],
                                           ['Completed',stats.completedJobs,'bg-success'],
                                           ['Declined', stats.declinedJobs, 'bg-danger'],
                                       ].map(([label, count, badge]) => (
                                           <tr key={label}>
                                               <td><span className={`badge ${badge}`}>{label}</span></td>
                                               <td className="fw-semibold">{count}</td>
                                               <td>
                                                   <div className="progress" style={{ height: 8 }}>
                                                       <div
                                                           className={`progress-bar ${badge}`}
                                                           style={{ width: stats.totalJobs ? `${(count / stats.totalJobs) * 100}%` : '0%' }}
                                                       />
                                                   </div>
                                               </td>
                                           </tr>
                                       ))}
                                   </tbody>
                               </table>
                           </div>
                       </div>

                       <div className="col-md-6">
                           <div className="card p-4 h-100">
                               <h6 className="fw-semibold mb-3">Users by Role</h6>
                               <table className="table table-sm mb-0">
                                   <tbody>
                                       {['customer', 'worker', 'contractor', 'admin'].map(role => (
                                           <tr key={role}>
                                               <td className="text-capitalize">{role}</td>
                                               <td className="fw-semibold">{stats.usersByRole[role] || 0}</td>
                                               <td>
                                                   <div className="progress" style={{ height: 8 }}>
                                                       <div
                                                           className="progress-bar bg-primary"
                                                           style={{ width: stats.totalUsers ? `${((stats.usersByRole[role] || 0) / stats.totalUsers) * 100}%` : '0%' }}
                                                       />
                                                   </div>
                                               </td>
                                           </tr>
                                       ))}
                                   </tbody>
                               </table>
                           </div>
                       </div>
                   </div>

                   {/* Top job types */}
                   {stats.topJobTypes?.length > 0 && (
                       <div className="card p-4 mb-5">
                           <h6 className="fw-semibold mb-3">Most Common Job Types</h6>
                           <div className="d-flex flex-wrap gap-2">
                               {stats.topJobTypes.map((t, i) => (
                                   <span key={i} className="badge bg-primary px-3 py-2" style={{ fontSize: '0.85rem' }}>
                                       {t.title} <span className="badge bg-light text-dark ms-1">{t.count}</span>
                                   </span>
                               ))}
                           </div>
                       </div>
                   )}
               </>
           )}

           {/* Complaints */}
           <h5 className="mb-3">
               Customer Complaints{' '}
               <span className="badge bg-danger ms-1">{complaints.filter(c => c.status === 'pending').length} pending</span>
           </h5>
           {complaints.length === 0 ? (
               <p className="text-muted">No complaints filed.</p>
           ) : (
               complaints.map(c => (
                   <div className="card mb-3 shadow-sm" key={c._id}>
                       <div className="card-body">
                           <div className="d-flex justify-content-between align-items-center mb-2">
                               <h6 className="mb-0">Job: <strong>{c.job?.title || 'N/A'}</strong></h6>
                               <span className={`badge ${c.status === 'resolved' ? 'bg-success' : 'bg-danger'}`}>
                                   {c.status}
                               </span>
                           </div>
                           <p className="mb-1 small"><strong>From:</strong> {c.customer?.name} ({c.customer?.email})</p>
                           <p className="mb-1 small"><strong>Complaint:</strong> {c.description}</p>
                           <p className="text-muted mb-2"><small>{new Date(c.createdAt).toLocaleDateString()}</small></p>
                           {c.status === 'pending' && (
                               <button className="btn btn-success btn-sm" onClick={() => handleResolve(c._id)}>
                                   Mark as Resolved
                               </button>
                           )}
                       </div>
                   </div>
               ))
           )}

           <button className="btn btn-secondary mt-3" onClick={() => navigate('/dashboard')}>
               Back to Dashboard
           </button>
       </div>
   )
}

export default Reports;
