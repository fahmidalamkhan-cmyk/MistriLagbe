import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const EMPTY_FORM = { skills: '', certifications: '', availability: 'available', phone: '', location: '', experience: '', bio: '' };

function ManageWorkers() {
   const [teamWorkers, setTeamWorkers] = useState([])
   const [workerId, setWorkerId] = useState('')
   const [adding, setAdding] = useState(false)
   const [editingId, setEditingId] = useState(null)
   const [editForm, setEditForm] = useState(EMPTY_FORM)
   const [saving, setSaving] = useState(false)
   const navigate = useNavigate()
   const token = localStorage.getItem('token')
   const contractorId = localStorage.getItem('contractorId')

   const fetchTeam = async () => {
       try {
           const res = await axios.get(
               `http://localhost:5000/api/contractors/workers/${contractorId}`,
               { headers: { Authorization: `Bearer ${token}` } }
           )
           setTeamWorkers(res.data)
       } catch {
           alert('Failed to fetch your team!')
       }
   }

   useEffect(() => {
       if (!contractorId) { navigate('/login'); return }
       fetchTeam()
   }, [])

   const handleAddWorker = async (e) => {
       e.preventDefault()
       if (!workerId.trim()) return alert('Please enter a Worker ID.')
       setAdding(true)
       try {
           await axios.post('http://localhost:5000/api/contractors/workers/add',
               { contractorId, workerId: workerId.trim() },
               { headers: { Authorization: `Bearer ${token}` } }
           )
           alert('Worker added to your team!')
           setWorkerId('')
           fetchTeam()
       } catch (err) {
           alert(err.response?.data?.message || 'Failed to add worker!')
       } finally {
           setAdding(false)
       }
   }

   const handleRemove = async (wid, name) => {
       if (!window.confirm(`Remove ${name} from your team?`)) return
       try {
           await axios.post('http://localhost:5000/api/contractors/workers/remove',
               { contractorId, workerId: wid },
               { headers: { Authorization: `Bearer ${token}` } }
           )
           fetchTeam()
       } catch {
           alert('Failed to remove worker!')
       }
   }

   const openEdit = (worker) => {
       setEditingId(worker._id)
       setEditForm({
           skills: worker.skills?.join(', ') || '',
           certifications: worker.certifications?.join(', ') || '',
           availability: worker.availability || 'available',
           phone: worker.phone || '',
           location: worker.location || '',
           experience: worker.experience || '',
           bio: worker.bio || '',
       })
   }

   const handleEditChange = (e) => {
       setEditForm(p => ({ ...p, [e.target.name]: e.target.value }))
   }

   const handleSaveEdit = async (workerId) => {
       setSaving(true)
       try {
           await axios.put(
               `http://localhost:5000/api/contractors/workers/${workerId}/profile`,
               {
                   contractorId,
                   skills: editForm.skills.split(',').map(s => s.trim()).filter(Boolean),
                   certifications: editForm.certifications.split(',').map(s => s.trim()).filter(Boolean),
                   availability: editForm.availability,
                   phone: editForm.phone,
                   location: editForm.location,
                   experience: editForm.experience,
                   bio: editForm.bio,
               },
               { headers: { Authorization: `Bearer ${token}` } }
           )
           setEditingId(null)
           fetchTeam()
       } catch (err) {
           alert(err.response?.data?.message || 'Failed to save changes!')
       } finally {
           setSaving(false)
       }
   }

   return (
       <div className="container mt-5 mb-5">
           <h2 className="mb-4">My Team</h2>

           {/* Add worker form */}
           <div className="card shadow-sm mb-4 p-4">
               <h5 className="mb-3">Add Worker to Team</h5>
               <p className="text-muted small mb-3">
                   Ask the worker to share their <strong>Worker ID</strong> from their profile page, then enter it below.
               </p>
               <form onSubmit={handleAddWorker} className="d-flex gap-2">
                   <input
                       type="text"
                       className="form-control"
                       placeholder="Paste Worker ID here..."
                       value={workerId}
                       onChange={e => setWorkerId(e.target.value)}
                   />
                   <button type="submit" className="btn btn-primary flex-shrink-0" disabled={adding}>
                       {adding ? 'Adding...' : 'Add Worker'}
                   </button>
               </form>
           </div>

           {/* Team list */}
           <h5 className="mb-3">Team Members ({teamWorkers.length})</h5>

           {teamWorkers.length === 0 ? (
               <div className="alert alert-info">No workers in your team yet.</div>
           ) : (
               teamWorkers.map(worker => (
                   <div className="card mb-3 shadow-sm" key={worker._id}>
                       {/* Worker summary row */}
                       <div className="card-body">
                           <div className="d-flex justify-content-between align-items-start">
                               <div className="d-flex align-items-center gap-3">
                                   {worker.profilePicture ? (
                                       <img src={worker.profilePicture} alt="Worker"
                                           style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover' }} />
                                   ) : (
                                       <div style={{ fontSize: '36px' }}>👷</div>
                                   )}
                                   <div>
                                       <h6 className="mb-0">{worker.user?.name}</h6>
                                       <p className="text-muted small mb-0">{worker.user?.email}</p>
                                       {worker.skills?.length > 0 && (
                                           <p className="small mb-0">
                                               <strong>Skills:</strong> {worker.skills.join(', ')}
                                           </p>
                                       )}
                                       {worker.certifications?.length > 0 && (
                                           <p className="small mb-0">
                                               <strong>Certifications:</strong> {worker.certifications.join(', ')}
                                           </p>
                                       )}
                                       {worker.location && (
                                           <p className="small mb-0 text-muted">{worker.location}</p>
                                       )}
                                   </div>
                               </div>
                               <div className="d-flex align-items-center gap-2 flex-shrink-0">
                                   <span className={`badge ${worker.availability === 'available' ? 'bg-success' : worker.availability === 'on_leave' ? 'bg-secondary' : 'bg-warning text-dark'}`}>
                                       {worker.availability === 'available' ? 'Available' : worker.availability === 'on_leave' ? 'On Leave' : 'Busy'}
                                   </span>
                                   <button
                                       className="btn btn-outline-primary btn-sm"
                                       onClick={() => editingId === worker._id ? setEditingId(null) : openEdit(worker)}>
                                       {editingId === worker._id ? 'Cancel' : 'Edit'}
                                   </button>
                                   <button
                                       className="btn btn-outline-danger btn-sm"
                                       onClick={() => handleRemove(worker._id, worker.user?.name)}>
                                       Remove
                                   </button>
                               </div>
                           </div>

                           {/* Inline edit form */}
                           {editingId === worker._id && (
                               <div className="mt-4 pt-3 border-top">
                                   <h6 className="mb-3">Edit Profile</h6>
                                   <div className="row g-3">
                                       <div className="col-md-6">
                                           <label className="form-label fw-semibold small">Skills</label>
                                           <input
                                               type="text"
                                               className="form-control form-control-sm"
                                               name="skills"
                                               placeholder="e.g. Plumbing, Electrical"
                                               value={editForm.skills}
                                               onChange={handleEditChange}
                                           />
                                           <div className="form-text">Separate with commas.</div>
                                       </div>
                                       <div className="col-md-6">
                                           <label className="form-label fw-semibold small">Certifications</label>
                                           <input
                                               type="text"
                                               className="form-control form-control-sm"
                                               name="certifications"
                                               placeholder="e.g. Safety Certificate, Trade License"
                                               value={editForm.certifications}
                                               onChange={handleEditChange}
                                           />
                                           <div className="form-text">Separate with commas.</div>
                                       </div>
                                       <div className="col-md-4">
                                           <label className="form-label fw-semibold small">Availability</label>
                                           <select
                                               className="form-select form-select-sm"
                                               name="availability"
                                               value={editForm.availability}
                                               onChange={handleEditChange}>
                                               <option value="available">Available</option>
                                               <option value="busy">Busy</option>
                                               <option value="on_leave">On Leave</option>
                                           </select>
                                       </div>
                                       <div className="col-md-4">
                                           <label className="form-label fw-semibold small">Phone</label>
                                           <input
                                               type="text"
                                               className="form-control form-control-sm"
                                               name="phone"
                                               placeholder="e.g. 01712345678"
                                               value={editForm.phone}
                                               onChange={handleEditChange}
                                           />
                                       </div>
                                       <div className="col-md-4">
                                           <label className="form-label fw-semibold small">Location</label>
                                           <input
                                               type="text"
                                               className="form-control form-control-sm"
                                               name="location"
                                               placeholder="e.g. Mirpur, Dhaka"
                                               value={editForm.location}
                                               onChange={handleEditChange}
                                           />
                                       </div>
                                       <div className="col-md-6">
                                           <label className="form-label fw-semibold small">Experience</label>
                                           <textarea
                                               className="form-control form-control-sm"
                                               name="experience"
                                               rows={2}
                                               placeholder="Describe past experience..."
                                               value={editForm.experience}
                                               onChange={handleEditChange}
                                           />
                                       </div>
                                       <div className="col-md-6">
                                           <label className="form-label fw-semibold small">Bio</label>
                                           <textarea
                                               className="form-control form-control-sm"
                                               name="bio"
                                               rows={2}
                                               placeholder="Short bio..."
                                               value={editForm.bio}
                                               onChange={handleEditChange}
                                           />
                                       </div>
                                   </div>
                                   <div className="mt-3 d-flex gap-2">
                                       <button
                                           className="btn btn-primary btn-sm"
                                           onClick={() => handleSaveEdit(worker._id)}
                                           disabled={saving}>
                                           {saving ? 'Saving...' : 'Save Changes'}
                                       </button>
                                       <button
                                           className="btn btn-secondary btn-sm"
                                           onClick={() => setEditingId(null)}>
                                           Cancel
                                       </button>
                                   </div>
                               </div>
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

export default ManageWorkers;
