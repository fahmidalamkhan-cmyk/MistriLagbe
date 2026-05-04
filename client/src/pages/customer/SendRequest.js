import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import MapPicker from '../../components/MapPicker/MapPicker';

function SendRequest() {
    const [recipientName, setRecipientName] = useState('')
    const [existingJob, setExistingJob] = useState(null)
    const [useMap, setUseMap] = useState(false)
    const [form, setForm] = useState({
        title: '',
        description: '',
        budget: '',
        location: '',
        duration: '',
        startDate: ''
    })
    const navigate = useNavigate()
    const location = useLocation()

    const params = new URLSearchParams(location.search)
    const workerId = params.get('workerId')
    const contractorId = params.get('contractorId')
    const jobId = params.get('jobId')
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('userId')

    useEffect(() => {
        if (!workerId && !contractorId) {
            alert('No worker or contractor selected.')
            navigate('/browse-workers')
            return
        }

        if (workerId) {
            axios.get(`http://localhost:5000/api/workers/${workerId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setRecipientName(res.data.user?.name || 'Worker'))
              .catch(() => {})
        }

        if (contractorId) {
            axios.get(`http://localhost:5000/api/contractors/${contractorId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setRecipientName(res.data.user?.name || 'Contractor'))
              .catch(() => {})
        }

        if (jobId) {
            axios.get(`http://localhost:5000/api/jobs/${jobId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setExistingJob(res.data))
              .catch(() => {})
        }
    }, [workerId, contractorId, jobId])

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!jobId && (!form.title || !form.description || !form.budget || !form.location || !form.duration)) {
            return alert('Please fill in all required fields!')
        }
        try {
            await axios.post('http://localhost:5000/api/customer/hire-request', {
                workerId: workerId || undefined,
                contractorId: contractorId || undefined,
                customerId: userId,
                jobId: jobId || null,
                title: existingJob?.title || form.title,
                description: existingJob?.description || form.description,
                budget: existingJob?.budget || Number(form.budget),
                location: existingJob?.location || form.location,
                duration: existingJob?.duration || form.duration,
                startDate: existingJob?.startDate || form.startDate || null
            }, { headers: { Authorization: `Bearer ${token}` } })
            alert(`Hire request sent to ${recipientName}! They will be notified.`)
            navigate('/my-jobs')
        } catch (err) {
            alert('Failed to send request! ' + (err.response?.data?.message || err.message))
        }
    }

    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-md-7">
                    <div className="card shadow-sm">
                        <div className="card-body p-4">
                            <h3 className="card-title text-center mb-1">Send Hire Request</h3>
                            {recipientName && (
                                <p className="text-center text-muted mb-4">
                                    To: <strong>{recipientName}</strong>
                                </p>
                            )}

                            {/* If coming from RecommendedWorkers, show existing job as read-only summary */}
                            {existingJob ? (
                                <form onSubmit={handleSubmit}>
                                    <div className="alert alert-info mb-4">
                                        <h6 className="fw-bold mb-2">Job Details</h6>
                                        <p className="mb-1"><strong>Title:</strong> {existingJob.title}</p>
                                        <p className="mb-1"><strong>Description:</strong> {existingJob.description}</p>
                                        <p className="mb-1"><strong>Budget:</strong> {existingJob.budget} tk</p>
                                        <p className="mb-1"><strong>Location:</strong> {existingJob.location}</p>
                                        <p className="mb-1"><strong>Duration:</strong> {existingJob.duration} days</p>
                                        {existingJob.startDate && (
                                            <p className="mb-0"><strong>Start:</strong> {new Date(existingJob.startDate).toLocaleString()}</p>
                                        )}
                                    </div>
                                    <p className="text-muted small mb-3">
                                        This will send your posted job to <strong>{recipientName}</strong>. They can accept or decline.
                                    </p>
                                    <div className="d-flex gap-2">
                                        <button type="submit" className="btn btn-primary w-100">
                                            Confirm & Send Request
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-secondary w-100"
                                            onClick={() => navigate(-1)}>
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                /* No jobId — came from Browse Workers, show full form */
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Work Title <span className="text-danger">*</span></label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="title"
                                            placeholder="e.g. Fix kitchen sink pipes"
                                            value={form.title}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Work Description <span className="text-danger">*</span></label>
                                        <textarea
                                            className="form-control"
                                            name="description"
                                            rows={4}
                                            placeholder="Describe what needs to be done in detail..."
                                            value={form.description}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Rate / Budget (tk) <span className="text-danger">*</span></label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            name="budget"
                                            placeholder="e.g. 500"
                                            min="1"
                                            value={form.budget}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <label className="form-label fw-semibold mb-0">
                                                Location <span className="text-danger">*</span>
                                            </label>
                                            <div className="btn-group btn-group-sm">
                                                <button type="button"
                                                    className={`btn ${!useMap ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setUseMap(false)}>
                                                    Type manually
                                                </button>
                                                <button type="button"
                                                    className={`btn ${useMap ? 'btn-primary' : 'btn-outline-primary'}`}
                                                    onClick={() => setUseMap(true)}>
                                                    Pick on map
                                                </button>
                                            </div>
                                        </div>
                                        {!useMap ? (
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="location"
                                                placeholder="e.g. Mirpur, Dhaka"
                                                value={form.location}
                                                onChange={handleChange}
                                                required
                                            />
                                        ) : (
                                            <div>
                                                <MapPicker onLocationSelect={(addr) => {
                                                    setForm(p => ({ ...p, location: addr }))
                                                    setUseMap(false)
                                                }} />
                                                {form.location && (
                                                    <div className="mt-2 small text-success">
                                                        Selected: <strong>{form.location}</strong>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label fw-semibold">Start Date & Time</label>
                                            <input
                                                type="datetime-local"
                                                className="form-control"
                                                name="startDate"
                                                value={form.startDate}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="col-md-6 mb-4">
                                            <label className="form-label fw-semibold">Duration (days) <span className="text-danger">*</span></label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                name="duration"
                                                placeholder="e.g. 2"
                                                min="1"
                                                value={form.duration}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="d-flex gap-2">
                                        <button type="submit" className="btn btn-primary w-100">
                                            Send Request
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-secondary w-100"
                                            onClick={() => navigate(-1)}>
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SendRequest;
