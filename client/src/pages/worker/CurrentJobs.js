import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function CurrentJobs() {
    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()
    const token = localStorage.getItem('token')
    const workerId = localStorage.getItem('workerId')

    const fetchJobs = async () => {
        try {
            const res = await axios.get(
                `http://localhost:5000/api/workers/${workerId}/assigned-jobs`,
                { headers: { Authorization: `Bearer ${token}` } }
            )
            setJobs(res.data)
        } catch {
            alert('Failed to fetch current jobs!')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchJobs() }, [])

    const statusBadge = (status) => {
        const map = {
            accepted:  ['bg-primary',            'Accepted'],
            ongoing:   ['bg-info text-dark',     'Ongoing'],
            completed: ['bg-success',            'Completed'],
            open:      ['bg-warning text-dark',  'Open'],
        }
        const [cls, label] = map[status] || ['bg-secondary', status]
        return <span className={`badge ${cls}`}>{label}</span>
    }

    const activeJobs    = jobs.filter(j => j.status === 'accepted' || j.status === 'ongoing')
    const completedJobs = jobs.filter(j => j.status === 'completed')

    if (loading) return <p className="container mt-5">Loading current jobs...</p>

    return (
        <div className="container mt-5 mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="mb-0">Current Jobs</h2>
                <span className="badge bg-primary fs-6">{activeJobs.length} active</span>
            </div>

            {activeJobs.length === 0 ? (
                <div className="alert alert-info">
                    You have no active jobs right now.{' '}
                    <button className="btn btn-link p-0 align-baseline" onClick={() => navigate('/view-jobs')}>
                        Browse available jobs
                    </button>.
                </div>
            ) : (
                activeJobs.map(job => (
                    <div className="card mb-3 shadow-sm" key={job._id}>
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                                <h5 className="mb-0">{job.title}</h5>
                                {statusBadge(job.status)}
                            </div>

                            <p className="text-muted small mb-3">{job.description}</p>

                            <div className="row small text-muted mb-3">
                                <div className="col-sm-3"><strong>Location:</strong> {job.location}</div>
                                <div className="col-sm-3"><strong>Budget:</strong> {job.budget} tk</div>
                                <div className="col-sm-3"><strong>Duration:</strong> {job.duration}</div>
                                {job.startDate && (
                                    <div className="col-sm-3">
                                        <strong>Start:</strong> {new Date(job.startDate).toLocaleString()}
                                    </div>
                                )}
                            </div>

                            {job.postedBy?.name && (
                                <p className="small text-muted mb-3">
                                    <strong>Customer:</strong> {job.postedBy.name}
                                    {job.postedBy.email && ` (${job.postedBy.email})`}
                                </p>
                            )}

                            <button
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => navigate(`/job-details/${job._id}`)}>
                                View Details
                            </button>
                        </div>
                    </div>
                ))
            )}

            {completedJobs.length > 0 && (
                <>
                    <h5 className="mt-4 mb-3">Completed Jobs ({completedJobs.length})</h5>
                    {completedJobs.map(job => (
                        <div className="card mb-2 shadow-sm border-success" key={job._id}>
                            <div className="card-body py-2">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <strong>{job.title}</strong>
                                        <span className="text-muted small ms-2">
                                            {job.location} · {job.budget} tk
                                        </span>
                                    </div>
                                    {statusBadge(job.status)}
                                </div>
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

export default CurrentJobs;
