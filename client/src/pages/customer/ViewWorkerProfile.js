import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

function ViewWorkerProfile() {
    const [worker, setWorker] = useState(null)
    const [reviews, setReviews] = useState([])
    const [loading, setLoading] = useState(true)
    const [actioning, setActioning] = useState(null)
    const [done, setDone] = useState(false)
    const navigate = useNavigate()
    const { id } = useParams()
    const [searchParams] = useSearchParams()
    const jobId = searchParams.get('jobId')
    const notificationId = searchParams.get('notificationId')
    const token = localStorage.getItem('token')

    useEffect(() => {
        const token = localStorage.getItem('token')
        Promise.all([
            axios.get(`http://localhost:5000/api/workers/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
            axios.get(`http://localhost:5000/api/customer/reviews/worker/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        ]).then(([workerRes, reviewRes]) => {
            setWorker(workerRes.data)
            setReviews(reviewRes.data)
            setLoading(false)
        }).catch(() => {
            alert('Failed to fetch worker profile!')
            setLoading(false)
        })
    }, [id])

    const avgRating = reviews.length
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : null

    const stars = (rating) => '⭐'.repeat(rating)

    const handleAccept = async () => {
        setActioning('accept')
        try {
            await axios.post('http://localhost:5000/api/customer/applicants/accept',
                { jobId, workerId: id, notificationId },
                { headers: { Authorization: `Bearer ${token}` } })
            setDone('accepted')
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to accept applicant!')
        } finally {
            setActioning(null)
        }
    }

    const handleReject = async () => {
        setActioning('reject')
        try {
            await axios.post('http://localhost:5000/api/customer/applicants/reject',
                { jobId, workerId: id, notificationId },
                { headers: { Authorization: `Bearer ${token}` } })
            setDone('rejected')
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to reject applicant!')
        } finally {
            setActioning(null)
        }
    }

    const handleKeepWaiting = async () => {
        if (notificationId) {
            await axios.put(
                `http://localhost:5000/api/customer/notifications/${notificationId}/read`,
                {}, { headers: { Authorization: `Bearer ${token}` } }
            ).catch(() => {})
        }
        navigate('/notifications')
    }

    if (loading) return <p className="container mt-5">Loading...</p>
    if (!worker) return <p className="container mt-5">Worker not found!</p>

    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-md-7">
                    <div className="card p-4 shadow-lg">

                        {/* Profile picture + name */}
                        <div className="text-center mb-4">
                            {worker.profilePicture ? (
                                <img
                                    src={worker.profilePicture}
                                    alt="Profile"
                                    style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #0d6efd' }}
                                />
                            ) : (
                                <div style={{ fontSize: '60px' }}>👷</div>
                            )}
                            <h3 className="mt-2">{worker.user.name}</h3>
                            <p className="text-muted">{worker.user.email}</p>
                            {avgRating && (
                                <span className="badge bg-warning text-dark fs-6">⭐ {avgRating} / 5</span>
                            )}
                        </div>

                        {/* Details */}
                        <div className="row mb-3">
                            <div className="col-md-6">
                                <div className="card p-3 bg-light mb-3">
                                    <h6>🛠️ Skills</h6>
                                    <p className="mb-0">{worker.skills?.length ? worker.skills.join(', ') : 'Not listed'}</p>
                                </div>
                            </div>
                            {worker.certifications?.length > 0 && (
                                <div className="col-md-6">
                                    <div className="card p-3 bg-light mb-3">
                                        <h6>🏅 Certifications</h6>
                                        <p className="mb-0">{worker.certifications.join(', ')}</p>
                                    </div>
                                </div>
                            )}
                            <div className="col-md-6">
                                <div className="card p-3 bg-light mb-3">
                                    <h6>📅 Availability</h6>
                                    <span className={`badge ${worker.availability === 'available' ? 'bg-success' : worker.availability === 'on_leave' ? 'bg-secondary' : 'bg-warning text-dark'}`}>
                                        {worker.availability === 'available' ? '✅ Available' : worker.availability === 'on_leave' ? '🏖️ On Leave' : '⏳ Busy'}
                                    </span>
                                </div>
                            </div>
                            {worker.phone && (
                                <div className="col-md-6">
                                    <div className="card p-3 bg-light mb-3">
                                        <h6>📞 Phone</h6>
                                        <p className="mb-0">{worker.phone}</p>
                                    </div>
                                </div>
                            )}
                            {worker.experience && (
                                <div className="col-12">
                                    <div className="card p-3 bg-light mb-3">
                                        <h6>💼 Experience</h6>
                                        <p className="mb-0">{worker.experience}</p>
                                    </div>
                                </div>
                            )}
                            {worker.bio && (
                                <div className="col-12">
                                    <div className="card p-3 bg-light mb-3">
                                        <h6>👤 About</h6>
                                        <p className="mb-0">{worker.bio}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Reviews */}
                        <div className="mb-4">
                            <h5>Customer Reviews ({reviews.length})</h5>
                            {reviews.length === 0 ? (
                                <p className="text-muted">No reviews yet.</p>
                            ) : (
                                reviews.map(r => (
                                    <div className="card p-3 mb-2 bg-light" key={r._id}>
                                        <div className="d-flex justify-content-between">
                                            <strong>{r.customer?.name || 'Customer'}</strong>
                                            <span>{stars(r.rating)}</span>
                                        </div>
                                        {r.comment && <p className="mb-0 mt-1 text-muted">{r.comment}</p>}
                                        <small className="text-muted">{new Date(r.createdAt).toLocaleDateString()}</small>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Application action panel — shown when arriving from a job_application notification */}
                        {jobId && !done && (
                            <div className="alert alert-info p-3 mb-3">
                                <p className="fw-semibold mb-2">This worker applied for your job. What would you like to do?</p>
                                <div className="d-flex gap-2 flex-wrap">
                                    <button
                                        className="btn btn-success"
                                        onClick={handleAccept}
                                        disabled={actioning !== null}>
                                        {actioning === 'accept' ? 'Accepting...' : '✅ Accept & Hire'}
                                    </button>
                                    <button
                                        className="btn btn-outline-secondary"
                                        onClick={handleKeepWaiting}
                                        disabled={actioning !== null}>
                                        ⏳ Keep in Waiting
                                    </button>
                                    <button
                                        className="btn btn-danger"
                                        onClick={handleReject}
                                        disabled={actioning !== null}>
                                        {actioning === 'reject' ? 'Rejecting...' : '❌ Reject'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {done && (
                            <div className={`alert ${done === 'accepted' ? 'alert-success' : 'alert-secondary'} mb-3`}>
                                {done === 'accepted'
                                    ? '✅ Worker hired! They have been notified.'
                                    : '❌ Applicant rejected. They have been notified.'}
                                <button className="btn btn-link p-0 ms-2" onClick={() => navigate('/notifications')}>
                                    Back to notifications
                                </button>
                            </div>
                        )}

                        {!jobId && (
                            <div className="d-flex gap-2">
                                <button className="btn btn-primary w-100" onClick={() => navigate(`/send-request?workerId=${id}`)}>
                                    💬 Send Request
                                </button>
                                <button className="btn btn-secondary w-100" onClick={() => navigate(-1)}>
                                    Back
                                </button>
                            </div>
                        )}

                        {jobId && (
                            <button className="btn btn-secondary w-100 mt-2" onClick={() => navigate(-1)}>
                                Back
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ViewWorkerProfile;
