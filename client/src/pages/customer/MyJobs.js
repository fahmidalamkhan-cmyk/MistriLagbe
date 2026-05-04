import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function MyJobs() {
    const [jobs, setJobs] = useState([])
    const [reviewForms, setReviewForms] = useState({})
    const [complaintForms, setComplaintForms] = useState({})
    const navigate = useNavigate()
    const userId = localStorage.getItem('userId')
    const token = localStorage.getItem('token')

    const fetchJobs = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/customer/my-jobs/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setJobs(res.data)
        } catch {
            alert('Failed to fetch your jobs!')
        }
    }

    useEffect(() => { fetchJobs() }, [])

    const handleDelete = async (jobId) => {
        if (!window.confirm('Delete this job post?')) return
        try {
            await axios.delete(`http://localhost:5000/api/customer/jobs/${jobId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            fetchJobs()
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete job!')
        }
    }

    const handleMarkDone = async (jobId) => {
        try {
            await axios.put(`http://localhost:5000/api/customer/jobs/${jobId}/mark-done`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            })
            fetchJobs()
        } catch { alert('Failed to mark work as done!') }
    }

    const handleMarkPayment = async (jobId) => {
        try {
            await axios.put(`http://localhost:5000/api/customer/jobs/${jobId}/mark-payment`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            })
            fetchJobs()
        } catch { alert('Failed to mark payment!') }
    }

    const handleHireApplicant = async (jobId, workerId) => {
        if (!window.confirm('Send a hire request to this worker?')) return
        try {
            await axios.post('http://localhost:5000/api/customer/hire-request', {
                jobId,
                workerId,
                customerId: userId
            }, { headers: { Authorization: `Bearer ${token}` } })
            alert('Hire request sent! The worker will be notified.')
            fetchJobs()
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to send hire request!')
        }
    }

    const handleSubmitReview = async (job) => {
        const form = reviewForms[job._id] || {}
        if (!form.rating) return alert('Please select a rating!')
        try {
            await axios.post('http://localhost:5000/api/customer/reviews', {
                jobId: job._id,
                workerId: job.assignedWorker?._id,
                customerId: userId,
                rating: Number(form.rating),
                comment: form.comment || ''
            }, { headers: { Authorization: `Bearer ${token}` } })
            alert('Review submitted!')
            fetchJobs()
        } catch (err) { alert(err.response?.data?.message || 'Failed to submit review!') }
    }

    const handleSubmitComplaint = async (job) => {
        const description = complaintForms[job._id]
        if (!description?.trim()) return alert('Please describe your complaint!')
        try {
            await axios.post('http://localhost:5000/api/customer/complaints', {
                jobId: job._id,
                workerId: job.assignedWorker?._id,
                customerId: userId,
                description
            }, { headers: { Authorization: `Bearer ${token}` } })
            alert('Complaint submitted! Admin will review it.')
            fetchJobs()
        } catch (err) { alert(err.response?.data?.message || 'Failed to submit complaint!') }
    }

    const statusBadge = (status) => {
        const map = {
            open:      ['bg-warning text-dark', 'Waiting to Accept'],
            accepted:  ['bg-primary',           'Accepted'],
            ongoing:   ['bg-info text-dark',    'Ongoing'],
            completed: ['bg-success',           'Completed'],
            declined:  ['bg-danger',            'Declined'],
        }
        const [cls, label] = map[status] || ['bg-secondary', status]
        return <span className={`badge ${cls}`}>{label}</span>
    }

    // Group jobs by status for ordered display
    const order = ['open', 'accepted', 'ongoing', 'completed', 'declined']
    const sorted = [...jobs].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status))

    return (
        <div className="container mt-5 mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="mb-0">My Jobs</h2>
                <button className="btn btn-primary" onClick={() => navigate('/post-job')}>
                    + Post New Job
                </button>
            </div>

            {jobs.length === 0 ? (
                <div className="alert alert-info">
                    You haven't posted any jobs yet.{' '}
                    <a href="/post-job">Post your first job</a> to get started.
                </div>
            ) : (
                sorted.map(job => (
                    <div className="card mb-3 shadow-sm" key={job._id}>
                        <div className="card-body">

                            {/* Header row */}
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h5 className="mb-1">{job.title}</h5>
                                    <p className="text-muted mb-0 small">{job.description}</p>
                                </div>
                                {statusBadge(job.status)}
                            </div>

                            {/* Details */}
                            <div className="row small text-muted mb-2">
                                <div className="col-md-3"><strong>Location:</strong> {job.location}</div>
                                <div className="col-md-3"><strong>Budget:</strong> {job.budget} tk</div>
                                <div className="col-md-3"><strong>Duration:</strong> {job.duration}</div>
                                {job.startDate && (
                                    <div className="col-md-3">
                                        <strong>Start:</strong> {new Date(job.startDate).toLocaleString()}
                                    </div>
                                )}
                            </div>

                            {job.assignedWorker?.user?.name && (
                                <p className="small text-muted mb-2">
                                    <strong>Worker:</strong> {job.assignedWorker.user.name}
                                </p>
                            )}

                            {/* ── OPEN: Applicants + Find a Worker + Delete ── */}
                            {job.status === 'open' && (
                                <div>
                                    {job.applicants?.length > 0 && (
                                        <div className="mb-3">
                                            <p className="fw-semibold small mb-2">
                                                Workers who applied ({job.applicants.length}):
                                            </p>
                                            {job.applicants.map(worker => (
                                                <div key={worker._id} className="d-flex align-items-center gap-2 mb-2">
                                                    <span className="small">{worker.user?.name || 'Worker'}</span>
                                                    <button
                                                        className="btn btn-success btn-sm"
                                                        onClick={() => handleHireApplicant(job._id, worker._id)}>
                                                        Hire
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="d-flex gap-2 flex-wrap">
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => navigate(`/recommended/${job._id}`)}>
                                            Find a Worker
                                        </button>
                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => handleDelete(job._id)}>
                                            🗑 Delete Post
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ── ACCEPTED / ONGOING ── */}
                            {(job.status === 'accepted' || job.status === 'ongoing') && (
                                <div className="d-flex gap-2 flex-wrap">
                                    {!job.workDone && (
                                        <button className="btn btn-success btn-sm"
                                            onClick={() => handleMarkDone(job._id)}>
                                            Mark Work Done
                                        </button>
                                    )}
                                    {!job.paymentDone && (
                                        <button className="btn btn-outline-primary btn-sm"
                                            onClick={() => handleMarkPayment(job._id)}>
                                            Mark Payment Done
                                        </button>
                                    )}
                                    {job.paymentDone && (
                                        <span className="badge bg-success align-self-center">Payment Paid ✓</span>
                                    )}
                                </div>
                            )}

                            {/* ── COMPLETED ── */}
                            {job.status === 'completed' && (
                                <div>
                                    <div className="d-flex gap-2 align-items-center mb-3 flex-wrap">
                                        {!job.paymentDone ? (
                                            <button className="btn btn-primary btn-sm"
                                                onClick={() => handleMarkPayment(job._id)}>
                                                Mark Payment Done
                                            </button>
                                        ) : (
                                            <span className="badge bg-success">Payment Paid ✓</span>
                                        )}
                                    </div>

                                    {/* Review */}
                                    {!job.reviewId ? (
                                        <div className="border rounded p-3 mb-3 bg-light">
                                            <h6 className="mb-2">Leave a Review</h6>
                                            <select
                                                className="form-select form-select-sm mb-2"
                                                value={reviewForms[job._id]?.rating || ''}
                                                onChange={e => setReviewForms(p => ({ ...p, [job._id]: { ...p[job._id], rating: e.target.value } }))}>
                                                <option value="">Select rating</option>
                                                <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                                                <option value="4">⭐⭐⭐⭐ Good</option>
                                                <option value="3">⭐⭐⭐ Average</option>
                                                <option value="2">⭐⭐ Poor</option>
                                                <option value="1">⭐ Very Poor</option>
                                            </select>
                                            <textarea
                                                className="form-control form-control-sm mb-2"
                                                rows={2}
                                                placeholder="Share your experience..."
                                                value={reviewForms[job._id]?.comment || ''}
                                                onChange={e => setReviewForms(p => ({ ...p, [job._id]: { ...p[job._id], comment: e.target.value } }))}
                                            />
                                            <button className="btn btn-primary btn-sm"
                                                onClick={() => handleSubmitReview(job)}>
                                                Submit Review
                                            </button>
                                        </div>
                                    ) : <p className="text-success small mb-2">✓ Review submitted</p>}

                                    {/* Complaint */}
                                    {!job.complaintId ? (
                                        <div className="border rounded p-3 bg-light">
                                            <h6 className="mb-2">File a Complaint</h6>
                                            <textarea
                                                className="form-control form-control-sm mb-2"
                                                rows={2}
                                                placeholder="Describe your complaint..."
                                                value={complaintForms[job._id] || ''}
                                                onChange={e => setComplaintForms(p => ({ ...p, [job._id]: e.target.value }))}
                                            />
                                            <button className="btn btn-danger btn-sm"
                                                onClick={() => handleSubmitComplaint(job)}>
                                                Submit Complaint
                                            </button>
                                        </div>
                                    ) : <p className="text-danger small mb-0">✓ Complaint submitted — Admin will review.</p>}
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

export default MyJobs;
