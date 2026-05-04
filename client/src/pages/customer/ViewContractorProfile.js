import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

function ViewContractorProfile() {
    const [contractor, setContractor] = useState(null)
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()
    const { id } = useParams()
    const token = localStorage.getItem('token')

    useEffect(() => {
        axios.get(`http://localhost:5000/api/contractors/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setContractor(res.data)
            setLoading(false)
        }).catch(() => {
            alert('Failed to load contractor profile!')
            setLoading(false)
        })
    }, [id])

    const availBadge = (av) => {
        if (av === 'available') return <span className="badge bg-success">✅ Available</span>
        if (av === 'on_leave')  return <span className="badge bg-secondary">🏖️ On Leave</span>
        return <span className="badge bg-warning text-dark">⏳ Busy</span>
    }

    if (loading) return <p className="container mt-5">Loading...</p>
    if (!contractor) return <p className="container mt-5">Contractor not found!</p>

    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-md-9">

                    {/* Contractor header card */}
                    <div className="card shadow-lg p-4 mb-4">
                        <div className="d-flex align-items-center gap-4">
                            <div style={{ fontSize: '64px' }}>🏗️</div>
                            <div className="flex-grow-1">
                                <h3 className="mb-1">{contractor.user?.name}</h3>
                                <p className="text-muted mb-2">{contractor.user?.email}</p>
                                <div className="d-flex flex-wrap gap-2">
                                    <span className="badge bg-primary fs-6">
                                        👷 {contractor.workers?.length || 0} worker{contractor.workers?.length !== 1 ? 's' : ''} in team
                                    </span>
                                    {contractor.avgRating ? (
                                        <span className="badge bg-warning text-dark fs-6">
                                            ⭐ {contractor.avgRating} / 5 ({contractor.reviewCount} review{contractor.reviewCount !== 1 ? 's' : ''})
                                        </span>
                                    ) : (
                                        <span className="badge bg-secondary">No reviews yet</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 d-flex gap-2">
                            <button
                                className="btn btn-primary"
                                onClick={() => navigate(`/send-request?contractorId=${id}`)}>
                                💬 Send Request to this Contractor
                            </button>
                            <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
                                Back
                            </button>
                        </div>
                    </div>

                    {/* Team section */}
                    <h5 className="mb-3">Meet the Team ({contractor.workers?.length || 0})</h5>

                    {(!contractor.workers || contractor.workers.length === 0) ? (
                        <div className="alert alert-info">This contractor has no workers in their team yet.</div>
                    ) : (
                        <div className="row g-3">
                            {contractor.workers.map(w => (
                                <div className="col-md-6" key={w._id}>
                                    <div className="card p-3 h-100 shadow-sm">
                                        <div className="d-flex align-items-center gap-3 mb-2">
                                            <div style={{ fontSize: '36px' }}>👷</div>
                                            <div>
                                                <h6 className="mb-0">{w.user?.name}</h6>
                                                <small className="text-muted">{w.user?.email}</small>
                                            </div>
                                        </div>

                                        <div className="d-flex flex-wrap gap-2 mb-2">
                                            {availBadge(w.availability)}
                                            {w.avgRating ? (
                                                <span className="badge bg-warning text-dark">⭐ {w.avgRating}</span>
                                            ) : (
                                                <span className="badge bg-light text-muted border">No reviews</span>
                                            )}
                                        </div>

                                        {w.location && (
                                            <p className="small text-muted mb-2">📍 {w.location}</p>
                                        )}

                                        {w.skills?.length > 0 && (
                                            <div className="mb-2">
                                                {w.skills.map((s, i) => (
                                                    <span key={i} className="badge bg-light text-dark border me-1 mb-1">{s}</span>
                                                ))}
                                            </div>
                                        )}

                                        {w.experience && (
                                            <p className="small text-muted mb-2">{w.experience}</p>
                                        )}

                                        <div className="mt-auto">
                                            <button
                                                className="btn btn-outline-primary btn-sm w-100"
                                                onClick={() => navigate(`/worker-profile/${w._id}`)}>
                                                View Full Profile →
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ViewContractorProfile;
