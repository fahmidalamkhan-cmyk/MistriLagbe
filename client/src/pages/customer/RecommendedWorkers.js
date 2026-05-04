import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

function RecommendedWorkers() {
    const [workers, setWorkers] = useState([])
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()
    const { jobId } = useParams()
    const token = localStorage.getItem('token')

    useEffect(() => {
        axios.get(`http://localhost:5000/api/jobs/${jobId}/recommended-workers`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setWorkers(res.data)
            setLoading(false)
        }).catch(() => {
            alert('Failed to fetch recommended workers!')
            setLoading(false)
        })
    }, [jobId])

    const stars = (rating) => {
        const full = Math.round(rating)
        return '⭐'.repeat(full) || '—'
    }

    if (loading) return <p className="container mt-5">Loading recommended workers...</p>

    return (
        <div className="container mt-5 mb-5">
            <h2>Recommended Workers</h2>
            <p className="text-muted">Ranked by skill fit, rating, reliability, and your hiring history.</p>

            {workers.length === 0 ? (
                <div className="alert alert-warning mt-4">
                    No available workers found right now. Try again later.
                </div>
            ) : (
                <div className="row mt-4">
                    {workers.map(worker => (
                        <div className="col-md-4 mb-4" key={worker._id}>
                            <div className="card h-100 shadow-sm">
                                <div className="card-body d-flex flex-column align-items-center text-center">

                                    {/* Profile picture */}
                                    {worker.profilePicture ? (
                                        <img
                                            src={worker.profilePicture}
                                            alt="Worker"
                                            style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #0d6efd', marginBottom: '10px' }}
                                        />
                                    ) : (
                                        <div style={{ fontSize: '52px', marginBottom: '8px' }}>👷</div>
                                    )}

                                    {/* Name & email */}
                                    <h5 className="mb-0">{worker.user?.name}</h5>
                                    <p className="text-muted small mb-2">{worker.user?.email}</p>

                                    {/* Rating */}
                                    <div className="mb-2">
                                        <span className="badge bg-warning text-dark">
                                            {worker.avgRating > 0
                                                ? `⭐ ${worker.avgRating.toFixed(1)} / 5  (${worker.reviewCount} review${worker.reviewCount !== 1 ? 's' : ''})`
                                                : 'No reviews yet'}
                                        </span>
                                    </div>

                                    {/* Skills with match highlight */}
                                    <p className="w-100 text-start mb-1">
                                        <strong>Skills:</strong>{' '}
                                        {worker.skills?.length > 0
                                            ? worker.skills.map(s => (
                                                <span
                                                    key={s}
                                                    className={`badge me-1 ${worker.matchedSkills?.includes(s) ? 'bg-success' : 'bg-light text-dark border'}`}
                                                    style={{ fontSize: '0.75rem' }}>
                                                    {s}
                                                </span>
                                            ))
                                            : <span className="text-muted">Not listed</span>}
                                    </p>
                                    {worker.matchedSkills?.length > 0 && (
                                        <p className="w-100 text-start mb-1 small text-success">
                                            Matches this job: {worker.matchedSkills.join(', ')}
                                        </p>
                                    )}

                                    {/* Certifications */}
                                    {worker.certifications?.length > 0 && (
                                        <p className="w-100 text-start mb-1">
                                            <strong>Certifications:</strong> {worker.certifications.join(', ')}
                                        </p>
                                    )}

                                    {/* Availability */}
                                    <p className="w-100 text-start mb-1">
                                        <strong>Availability:</strong>{' '}
                                        <span className={`badge ${worker.availability === 'available' ? 'bg-success' : worker.availability === 'on_leave' ? 'bg-secondary' : 'bg-warning text-dark'}`}>
                                            {worker.availability === 'available' ? 'Available' : worker.availability === 'on_leave' ? 'On Leave' : 'Busy'}
                                        </span>
                                    </p>

                                    {/* Phone */}
                                    {worker.phone && (
                                        <p className="w-100 text-start mb-1">
                                            <strong>Phone:</strong> {worker.phone}
                                        </p>
                                    )}

                                    {/* Experience */}
                                    {worker.experience && (
                                        <p className="w-100 text-start mb-1">
                                            <strong>Experience:</strong> {worker.experience}
                                        </p>
                                    )}

                                    {/* Bio */}
                                    {worker.bio && (
                                        <p className="w-100 text-start mb-2 text-muted small">
                                            {worker.bio}
                                        </p>
                                    )}

                                    {/* Buttons */}
                                    <div className="mt-auto w-100 pt-3 d-flex gap-2">
                                        <button
                                            className="btn btn-primary w-100"
                                            onClick={() => navigate(`/send-request?workerId=${worker._id}&jobId=${jobId}`)}>
                                            Send Request
                                        </button>
                                        <button
                                            className="btn btn-outline-secondary w-100"
                                            onClick={() => navigate(`/worker-profile/${worker._id}`)}>
                                            View Profile
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <button className="btn btn-secondary mt-2" onClick={() => navigate('/dashboard')}>
                Back to Dashboard
            </button>
        </div>
    )
}

export default RecommendedWorkers;
