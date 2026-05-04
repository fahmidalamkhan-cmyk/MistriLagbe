import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';

const AVAIL_BADGE = {
    available: <span className="badge bg-success">Available</span>,
    busy: <span className="badge bg-warning text-dark">Busy</span>,
    on_leave: <span className="badge bg-secondary">On Leave</span>,
};

function stars(avg) {
    if (!avg) return <span className="text-muted">No reviews</span>;
    return (
        <span>
            {'⭐'.repeat(Math.round(avg))}{' '}
            <strong>{avg.toFixed(1)}</strong> / 5
        </span>
    );
}

function Row({ label, values, renderCell }) {
    return (
        <tr>
            <td className="fw-semibold text-muted small bg-light" style={{ whiteSpace: 'nowrap' }}>{label}</td>
            {values.map((v, i) => (
                <td key={i} className="text-center align-middle">
                    {renderCell(v)}
                </td>
            ))}
        </tr>
    );
}

function CompareWorkers() {
    const [workers, setWorkers] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const token = localStorage.getItem('token')

    useEffect(() => {
        const ids = searchParams.get('ids') || ''
        if (!ids) { navigate('/browse-workers'); return }
        axios.get(`http://localhost:5000/api/workers/compare?ids=${ids}`,
            { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setWorkers(res.data))
            .catch(() => alert('Failed to load comparison!'))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <p className="container mt-5">Loading comparison...</p>
    if (!workers.length) return <p className="container mt-5">No workers to compare.</p>

    return (
        <div className="container mt-5 mb-5">
            <h2 className="mb-1">Compare Workers</h2>
            <p className="text-muted mb-4">Side-by-side comparison of selected workers.</p>

            <div className="table-responsive">
                <table className="table table-bordered align-middle">
                    <thead className="table-dark">
                        <tr>
                            <th style={{ width: '160px' }}></th>
                            {workers.map(w => (
                                <th key={w._id} className="text-center">
                                    {w.profilePicture
                                        ? <img src={w.profilePicture} alt="" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover' }} className="mb-1 d-block mx-auto" />
                                        : <div style={{ fontSize: 36 }} className="mb-1">👷</div>
                                    }
                                    <div>{w.user?.name || '—'}</div>
                                    <small className="text-muted fw-normal">{w.user?.email}</small>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        <Row label="Rating"
                            values={workers}
                            renderCell={w => (
                                <div>
                                    {stars(w.avgRating)}
                                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                        {w.reviewCount} review{w.reviewCount !== 1 ? 's' : ''}
                                    </div>
                                </div>
                            )}
                        />
                        <Row label="Availability"
                            values={workers}
                            renderCell={w => AVAIL_BADGE[w.availability] || <span className="text-muted">—</span>}
                        />
                        <Row label="Location"
                            values={workers}
                            renderCell={w => w.location || <span className="text-muted">—</span>}
                        />
                        <Row label="Skills"
                            values={workers}
                            renderCell={w => w.skills?.length
                                ? w.skills.map(s => <span key={s} className="badge bg-primary me-1 mb-1">{s}</span>)
                                : <span className="text-muted">—</span>
                            }
                        />
                        <Row label="Certifications"
                            values={workers}
                            renderCell={w => w.certifications?.length
                                ? w.certifications.map(c => <span key={c} className="badge bg-info text-dark me-1 mb-1">{c}</span>)
                                : <span className="text-muted">—</span>
                            }
                        />
                        <Row label="Experience"
                            values={workers}
                            renderCell={w => w.experience
                                ? <span className="small">{w.experience}</span>
                                : <span className="text-muted">—</span>
                            }
                        />
                        <Row label="Jobs done"
                            values={workers}
                            renderCell={w => <strong>{w.jobHistory?.length ?? 0}</strong>}
                        />
                        <Row label="Phone"
                            values={workers}
                            renderCell={w => w.phone || <span className="text-muted">—</span>}
                        />
                        <Row label=""
                            values={workers}
                            renderCell={w => (
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => navigate(`/worker-profile/${w._id}`)}>
                                    View Profile
                                </button>
                            )}
                        />
                    </tbody>
                </table>
            </div>

            <button className="btn btn-secondary mt-3" onClick={() => navigate('/browse-workers')}>
                Back to Browse
            </button>
        </div>
    )
}

export default CompareWorkers;
