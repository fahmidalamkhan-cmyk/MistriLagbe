import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function BrowseContractors() {
    const [contractors, setContractors] = useState([])
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()
    const token = localStorage.getItem('token')

    useEffect(() => {
        axios.get('http://localhost:5000/api/contractors', {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            setContractors(res.data)
            setLoading(false)
        }).catch(() => {
            alert('Failed to fetch contractors!')
            setLoading(false)
        })
    }, [])

    if (loading) return <p className="container mt-5">Loading contractors...</p>

    return (
        <div className="container mt-5 mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="mb-0">Browse Contractors</h2>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/dashboard')}>
                    ← Back
                </button>
            </div>

            {contractors.length === 0 ? (
                <div className="alert alert-info">No contractors available yet.</div>
            ) : (
                <div className="row g-4">
                    {contractors.map(c => {
                        const locations = [...new Set(
                            (c.workers || []).map(w => w.location).filter(Boolean)
                        )].slice(0, 2).join(', ')

                        return (
                            <div className="col-md-6 col-lg-4" key={c._id}>
                                <div className="card h-100 shadow-sm p-3">
                                    <div className="d-flex align-items-center gap-3 mb-3">
                                        <div style={{ fontSize: '40px' }}>🏗️</div>
                                        <div>
                                            <h5 className="mb-0">{c.user?.name}</h5>
                                            <p className="text-muted mb-0 small">{c.user?.email}</p>
                                        </div>
                                    </div>

                                    <div className="d-flex flex-wrap gap-2 mb-3">
                                        <span className="badge bg-primary">
                                            👷 {c.workers?.length || 0} worker{c.workers?.length !== 1 ? 's' : ''}
                                        </span>
                                        {c.avgRating ? (
                                            <span className="badge bg-warning text-dark">
                                                ⭐ {c.avgRating} / 5 ({c.reviewCount} review{c.reviewCount !== 1 ? 's' : ''})
                                            </span>
                                        ) : (
                                            <span className="badge bg-secondary">No reviews yet</span>
                                        )}
                                    </div>

                                    {locations && (
                                        <p className="text-muted small mb-3">
                                            📍 {locations}
                                        </p>
                                    )}

                                    <div className="mt-auto">
                                        <button
                                            className="btn btn-primary w-100"
                                            onClick={() => navigate(`/contractor-profile/${c._id}`)}>
                                            View Profile & Team →
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default BrowseContractors;
