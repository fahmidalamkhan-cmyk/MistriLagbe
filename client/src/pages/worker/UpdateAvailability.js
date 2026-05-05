import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function UpdateAvailability() {
   const [availability, setAvailability] = useState('available')
   const navigate = useNavigate()

   const handleUpdate = async (e) => {
       e.preventDefault()
       try {
           const token = localStorage.getItem('token')
           const workerId = localStorage.getItem('workerId')
           await axios.put(`http://localhost:5000/api/workers/${workerId}/availability`, {
               availability: availability
           }, {
               headers: { Authorization: `Bearer ${token}` }
           })
           alert('Availability updated successfully!')
           navigate('/dashboard')
       } catch (err) {
           alert('Failed to update availability!')
       }
   }

   return (
       <div className="container mt-5">
           <div className="row justify-content-center">
               <div className="col-md-6">
                   <div className="card">
                       <div className="card-body">
                           <h2 className="card-title text-center">Update Availability</h2>
                           <form onSubmit={handleUpdate}>
                               <div className="mb-3">
                                   <label className="form-label">Availability Status</label>
                                   <select
                                       className="form-control"
                                       value={availability}
                                       onChange={(e) => setAvailability(e.target.value)}
                                   >
                                       <option value="available">Available</option>
                                       <option value="busy">Busy</option>
                                       <option value="on_leave">On Leave</option>
                                   </select>
                               </div>
                               <button type="submit" className="btn btn-primary w-100">
                                   Update
                               </button>
                               <button
                                   type="button"
                                   className="btn btn-secondary w-100 mt-2"
                                   onClick={() => navigate('/dashboard')}>
                                   Back to Dashboard
                               </button>
                           </form>
                       </div>
                   </div>
               </div>
           </div>
       </div>
   )
}

export default UpdateAvailability;
