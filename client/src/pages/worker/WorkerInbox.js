import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function WorkerInbox() {
   const [requests, setRequests] = useState([])
   const navigate = useNavigate()
   const token = localStorage.getItem('token')
   const userId = localStorage.getItem('userId')
   const workerId = localStorage.getItem('workerId')

   const fetchRequests = async () => {
       try {
           const res = await axios.get(
               `http://localhost:5000/api/workers/inbox/${userId}`,
               { headers: { Authorization: `Bearer ${token}` } }
           )
           setRequests(res.data)
       } catch (err) {
           alert('Failed to fetch inbox!')
       }
   }

   useEffect(() => { fetchRequests() }, [])

   const handleAccept = async (notification) => {
       try {
           await axios.put(
               `http://localhost:5000/api/workers/${workerId}/accept-job`,
               { jobId: notification.job_id?._id || notification.job_id },
               { headers: { Authorization: `Bearer ${token}` } }
           )
           await axios.put(
               `http://localhost:5000/api/customer/notifications/${notification._id}/read`,
               {},
               { headers: { Authorization: `Bearer ${token}` } }
           )
           alert('Job accepted! Customer has been notified.')
           fetchRequests()
       } catch (err) {
           alert('Failed to accept job! ' + (err.response?.data?.message || err.message))
       }
   }

   const handleDecline = async (notification) => {
       try {
           await axios.put(
               `http://localhost:5000/api/workers/${workerId}/decline-job`,
               { jobId: notification.job_id?._id || notification.job_id },
               { headers: { Authorization: `Bearer ${token}` } }
           )
           await axios.put(
               `http://localhost:5000/api/customer/notifications/${notification._id}/read`,
               {},
               { headers: { Authorization: `Bearer ${token}` } }
           )
           alert('Job declined.')
           fetchRequests()
       } catch (err) {
           alert('Failed to decline job! ' + (err.response?.data?.message || err.message))
       }
   }

   const pending = requests.filter(r => !r.is_read)
   const past = requests.filter(r => r.is_read)

   return (
       <div className="container mt-5 mb-5">
           <h2>Inbox</h2>

           <h5 className="mt-4">Pending Requests ({pending.length})</h5>
           {pending.length === 0 ? (
               <p className="text-muted">No pending hire requests.</p>
           ) : (
               pending.map(n => (
                   <div className="card mb-3 shadow-sm border-primary" key={n._id}>
                       <div className="card-body">
                           <h6 className="mb-1">New Hire Request</h6>
                           <p className="mb-2">{n.message}</p>
                           {n.customer_id && (
                               <p className="mb-1 small text-muted">
                                   From: <strong>{n.customer_id.name}</strong> ({n.customer_id.email})
                               </p>
                           )}
                           {n.job_id && (
                               <div className="bg-light rounded p-2 mb-3 small">
                                   <p className="mb-1"><strong>Work:</strong> {n.job_id.title}</p>
                                   <p className="mb-1"><strong>Description:</strong> {n.job_id.description}</p>
                                   <p className="mb-1"><strong>Location:</strong> {n.job_id.location}</p>
                                   <p className="mb-1"><strong>Rate:</strong> {n.job_id.budget} tk</p>
                                   <p className="mb-1"><strong>Duration:</strong> {n.job_id.duration} day(s)</p>
                                   {n.job_id.startDate && (
                                       <p className="mb-0"><strong>Start Date:</strong> {new Date(n.job_id.startDate).toLocaleDateString()}</p>
                                   )}
                               </div>
                           )}
                           <div className="d-flex gap-2">
                               <button
                                   className="btn btn-success w-100"
                                   onClick={() => handleAccept(n)}>
                                   Accept
                               </button>
                               <button
                                   className="btn btn-danger w-100"
                                   onClick={() => handleDecline(n)}>
                                   Decline
                               </button>
                           </div>
                       </div>
                   </div>
               ))
           )}

           {past.length > 0 && (
               <>
                   <h5 className="mt-4">Past Requests ({past.length})</h5>
                   {past.map(n => (
                       <div className="card mb-2 shadow-sm text-muted" key={n._id}>
                           <div className="card-body py-2">
                               <small>{n.message}</small>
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

export default WorkerInbox;
