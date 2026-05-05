import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function SetProfile() {
   const navigate = useNavigate()
   const [form, setForm] = useState({
       phone: '',
       location: '',
       skills: '',
       certifications: '',
       experience: '',
       bio: '',
       profilePicture: '',
   })
   const [preview, setPreview] = useState('')
   const [loading, setLoading] = useState(false)

   useEffect(() => {
       const workerId = localStorage.getItem('workerId')
       if (!workerId) {
           alert('Worker ID not found. Please login as a worker!')
           navigate('/login')
           return
       }
       const token = localStorage.getItem('token')
       axios.get(`http://localhost:5000/api/workers/${workerId}`, {
           headers: { Authorization: `Bearer ${token}` }
       }).then(res => {
           const w = res.data
           setForm({
               phone: w.phone || '',
               location: w.location || '',
               skills: w.skills ? w.skills.join(', ') : '',
               certifications: w.certifications ? w.certifications.join(', ') : '',
               experience: w.experience || '',
               bio: w.bio || '',
               profilePicture: w.profilePicture || '',
           })
           if (w.profilePicture) setPreview(w.profilePicture)
       }).catch(() => {})
   }, [navigate])

   const handleChange = (e) => {
       setForm({ ...form, [e.target.name]: e.target.value })
   }

   const handleImageChange = (e) => {
       const file = e.target.files[0]
       if (!file) return
       const reader = new FileReader()
       reader.onloadend = () => {
           setPreview(reader.result)
           setForm(prev => ({ ...prev, profilePicture: reader.result }))
       }
       reader.readAsDataURL(file)
   }

   const handleSubmit = async (e) => {
       e.preventDefault()
       const workerId = localStorage.getItem('workerId')
       const token = localStorage.getItem('token')
       setLoading(true)
       try {
           await axios.put(
               `http://localhost:5000/api/workers/${workerId}/profile`,
               {
                   phone: form.phone,
                   location: form.location,
                   skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
                   certifications: form.certifications.split(',').map(s => s.trim()).filter(Boolean),
                   experience: form.experience,
                   bio: form.bio,
                   profilePicture: form.profilePicture,
               },
               { headers: { Authorization: `Bearer ${token}` } }
           )
           alert('Profile saved successfully!')
           navigate('/dashboard')
       } catch (err) {
           alert('Failed to save profile! ' + (err.response?.data?.message || err.message))
       } finally {
           setLoading(false)
       }
   }

   return (
       <div className="container mt-5 mb-5">
           <div className="row justify-content-center">
               <div className="col-md-7">
                   <div className="card p-4">
                       <h3 className="mb-4 text-center">Create / Edit Profile</h3>

                       {/* Worker ID for sharing with contractor */}
                       <div className="alert alert-secondary py-2 mb-4 d-flex justify-content-between align-items-center">
                           <span className="small">
                               <strong>Your Worker ID:</strong>{' '}
                               <code>{localStorage.getItem('workerId')}</code>
                           </span>
                           <button
                               type="button"
                               className="btn btn-outline-secondary btn-sm"
                               onClick={() => {
                                   navigator.clipboard.writeText(localStorage.getItem('workerId'))
                                   alert('Worker ID copied!')
                               }}>
                               Copy
                           </button>
                       </div>

                       {/* Profile Picture */}
                       <div className="text-center mb-4">
                           {preview ? (
                               <img
                                   src={preview}
                                   alt="Profile"
                                   style={{
                                       width: '120px',
                                       height: '120px',
                                       borderRadius: '50%',
                                       objectFit: 'cover',
                                       border: '3px solid #0d6efd'
                                   }}
                               />
                           ) : (
                               <div
                                   style={{
                                       width: '120px',
                                       height: '120px',
                                       borderRadius: '50%',
                                       background: '#e9ecef',
                                       display: 'inline-flex',
                                       alignItems: 'center',
                                       justifyContent: 'center',
                                       fontSize: '40px',
                                       border: '3px solid #dee2e6'
                                   }}
                               >
                                   👷
                               </div>
                           )}
                           <div className="mt-2">
                               <label className="btn btn-outline-primary btn-sm">
                                   Upload Photo
                                   <input
                                       type="file"
                                       accept="image/*"
                                       style={{ display: 'none' }}
                                       onChange={handleImageChange}
                                   />
                               </label>
                           </div>
                       </div>

                       <form onSubmit={handleSubmit}>
                           <div className="mb-3">
                               <label className="form-label fw-semibold">Phone Number</label>
                               <input
                                   type="tel"
                                   className="form-control"
                                   name="phone"
                                   placeholder="e.g. 01712345678"
                                   value={form.phone}
                                   onChange={handleChange}
                               />
                           </div>

                           <div className="mb-3">
                               <label className="form-label fw-semibold">Location</label>
                               <input
                                   type="text"
                                   className="form-control"
                                   name="location"
                                   placeholder="e.g. Mirpur, Dhaka"
                                   value={form.location}
                                   onChange={handleChange}
                               />
                           </div>

                           <div className="mb-3">
                               <label className="form-label fw-semibold">Skills</label>
                               <input
                                   type="text"
                                   className="form-control"
                                   name="skills"
                                   placeholder="e.g. Plumbing, Electrical, Painting"
                                   value={form.skills}
                                   onChange={handleChange}
                               />
                               <div className="form-text">Separate skills with commas.</div>
                           </div>

                           <div className="mb-3">
                               <label className="form-label fw-semibold">Certifications</label>
                               <input
                                   type="text"
                                   className="form-control"
                                   name="certifications"
                                   placeholder="e.g. Safety Certificate, Trade License"
                                   value={form.certifications}
                                   onChange={handleChange}
                               />
                               <div className="form-text">Separate certifications with commas.</div>
                           </div>

                           <div className="mb-3">
                               <label className="form-label fw-semibold">Past Experience</label>
                               <textarea
                                   className="form-control"
                                   name="experience"
                                   rows={4}
                                   placeholder="Describe your past work experience..."
                                   value={form.experience}
                                   onChange={handleChange}
                               />
                           </div>

                           <div className="mb-4">
                               <label className="form-label fw-semibold">About You (Bio)</label>
                               <textarea
                                   className="form-control"
                                   name="bio"
                                   rows={3}
                                   placeholder="Write a short bio about yourself..."
                                   value={form.bio}
                                   onChange={handleChange}
                               />
                           </div>

                           <div className="d-flex gap-2">
                               <button
                                   type="submit"
                                   className="btn btn-primary w-100"
                                   disabled={loading}
                               >
                                   {loading ? 'Saving...' : 'Save Profile'}
                               </button>
                               <button
                                   type="button"
                                   className="btn btn-secondary w-100"
                                   onClick={() => navigate('/dashboard')}
                               >
                                   Cancel
                               </button>
                           </div>
                       </form>
                   </div>
               </div>
           </div>
       </div>
   )
}

export default SetProfile;
