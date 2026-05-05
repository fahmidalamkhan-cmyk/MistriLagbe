import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ROLE_BADGE = {
   customer:   'bg-primary',
   worker:     'bg-success',
   contractor: 'bg-warning text-dark',
   admin:      'bg-danger',
};

function ViewUsers() {
   const [users, setUsers] = useState([])
   const [roleFilter, setRoleFilter] = useState('all')
   const navigate = useNavigate()
   const token = localStorage.getItem('token')

   const fetchUsers = async () => {
       try {
           const res = await axios.get('http://localhost:5000/api/admin/users', {
               headers: { Authorization: `Bearer ${token}` }
           })
           setUsers(res.data)
       } catch {
           alert('Failed to fetch users!')
       }
   }

   useEffect(() => { fetchUsers() }, [])

   const handleBlock = async (id, isBlocked) => {
       const action = isBlocked ? 'unblock' : 'block'
       if (!window.confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} this user?`)) return
       try {
           await axios.put(`http://localhost:5000/api/admin/users/${id}/block`,
               { isBlocked: !isBlocked },
               { headers: { Authorization: `Bearer ${token}` } }
           )
           fetchUsers()
       } catch {
           alert(`Failed to ${action} user!`)
       }
   }

   const handleRemove = async (id, name) => {
       if (!window.confirm(`Permanently remove ${name}? This cannot be undone.`)) return
       try {
           await axios.delete(`http://localhost:5000/api/admin/users/${id}`, {
               headers: { Authorization: `Bearer ${token}` }
           })
           fetchUsers()
       } catch {
           alert('Failed to remove user!')
       }
   }

   const filtered = roleFilter === 'all' ? users : users.filter(u => u.role === roleFilter)

   return (
       <div className="container mt-5 mb-5">
           <div className="d-flex justify-content-between align-items-center mb-4">
               <h2 className="mb-0">All Users</h2>
               <span className="text-muted small">{filtered.length} of {users.length} users</span>
           </div>

           {/* Role filter */}
           <div className="btn-group mb-4">
               {['all', 'customer', 'worker', 'contractor', 'admin'].map(r => (
                   <button
                       key={r}
                       className={`btn btn-sm ${roleFilter === r ? 'btn-dark' : 'btn-outline-secondary'}`}
                       onClick={() => setRoleFilter(r)}>
                       {r.charAt(0).toUpperCase() + r.slice(1)}
                   </button>
               ))}
           </div>

           {filtered.length === 0 ? (
               <div className="alert alert-info">No users found.</div>
           ) : (
               <div className="table-responsive">
                   <table className="table table-bordered table-hover align-middle">
                       <thead className="table-dark">
                           <tr>
                               <th>Name</th>
                               <th>Email</th>
                               <th>Role</th>
                               <th>Status</th>
                               <th>Registered</th>
                               <th>Activity</th>
                               <th>Actions</th>
                           </tr>
                       </thead>
                       <tbody>
                           {filtered.map(user => (
                               <tr key={user._id} className={user.isBlocked ? 'table-danger' : ''}>
                                   <td className="fw-semibold">{user.name}</td>
                                   <td className="text-muted small">{user.email}</td>
                                   <td>
                                       <span className={`badge ${ROLE_BADGE[user.role] || 'bg-secondary'}`}>
                                           {user.role}
                                       </span>
                                   </td>
                                   <td>
                                       {user.isBlocked
                                           ? <span className="badge bg-danger">Blocked</span>
                                           : <span className="badge bg-success">Active</span>}
                                   </td>
                                   <td className="small text-muted">
                                       {new Date(user.createdAt).toLocaleDateString()}
                                   </td>
                                   <td className="small">
                                       {user.role === 'customer' && `${user.jobsPosted} job${user.jobsPosted !== 1 ? 's' : ''} posted`}
                                       {user.role === 'worker' && `${user.jobsCompleted} job${user.jobsCompleted !== 1 ? 's' : ''} completed`}
                                       {user.role === 'contractor' && '—'}
                                       {user.role === 'admin' && '—'}
                                   </td>
                                   <td>
                                       <div className="d-flex gap-2">
                                           {user.role !== 'admin' && (
                                               <button
                                                   className={`btn btn-sm ${user.isBlocked ? 'btn-success' : 'btn-warning'}`}
                                                   onClick={() => handleBlock(user._id, user.isBlocked)}>
                                                   {user.isBlocked ? 'Unblock' : 'Block'}
                                               </button>
                                           )}
                                           {user.role !== 'admin' && (
                                               <button
                                                   className="btn btn-sm btn-danger"
                                                   onClick={() => handleRemove(user._id, user.name)}>
                                                   Remove
                                               </button>
                                           )}
                                       </div>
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

export default ViewUsers;
