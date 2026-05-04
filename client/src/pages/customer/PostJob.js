import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import MapPicker from '../../components/MapPicker/MapPicker';

function PostJob() {
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [location, setLocation] = useState('')
    const [budget, setBudget] = useState('')
    const [duration, setDuration] = useState('')
    const [startDate, setStartDate] = useState('')
    const [useMap, setUseMap] = useState(false)
    const [estimate, setEstimate] = useState(null)
    const navigate = useNavigate()

    const fetchEstimate = async (keyword) => {
        if (!keyword || keyword.trim().length < 3) return
        try {
            const token = localStorage.getItem('token')
            const res = await axios.get(
                `http://localhost:5000/api/jobs/price-estimate?keyword=${encodeURIComponent(keyword.trim())}`,
                { headers: { Authorization: `Bearer ${token}` } }
            )
            setEstimate(res.data.source === 'none' ? null : res.data)
        } catch {
            setEstimate(null)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem('token')
            await axios.post('http://localhost:5000/api/jobs', {
                title,
                description,
                location,
                budget,
                duration,
                startDate: startDate || null,
                postedBy: localStorage.getItem('userId')
            }, {
                headers: { Authorization: `Bearer ${token}` }
            })
            navigate('/my-jobs')
        } catch (err) {
            alert('Failed to post job!')
        }
    }

    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-md-7">
                    <div className="card shadow-sm">
                        <div className="card-body p-4">
                            <h2 className="card-title text-center mb-4">Post a Job</h2>
                            <form onSubmit={handleSubmit}>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Job Type <span className="text-danger">*</span></label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Electrician, Plumber"
                                        value={title}
                                        onChange={(e) => { setTitle(e.target.value); setEstimate(null) }}
                                        onBlur={(e) => fetchEstimate(e.target.value)}
                                        required
                                    />
                                    {estimate && (
                                        <div className="alert alert-info py-2 px-3 mt-2 mb-0 small">
                                            <strong>Estimated price range:</strong>{' '}
                                            Tk {estimate.min.toLocaleString()} – {estimate.max.toLocaleString()}
                                            {' '}(avg Tk {estimate.avg.toLocaleString()})
                                            {estimate.source === 'historical'
                                                ? ` · based on ${estimate.count} similar job${estimate.count !== 1 ? 's' : ''} on the platform`
                                                : ' · market estimate'}
                                        </div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Description <span className="text-danger">*</span></label>
                                    <textarea
                                        className="form-control"
                                        rows={3}
                                        placeholder="Describe the job..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        required
                                    />
                                </div>

                                {/* Location — manual or map */}
                                <div className="mb-3">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <label className="form-label fw-semibold mb-0">
                                            Location <span className="text-danger">*</span>
                                        </label>
                                        <div className="btn-group btn-group-sm">
                                            <button
                                                type="button"
                                                className={`btn ${!useMap ? 'btn-primary' : 'btn-outline-primary'}`}
                                                onClick={() => setUseMap(false)}>
                                                Type manually
                                            </button>
                                            <button
                                                type="button"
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
                                            placeholder="e.g. Mirpur, Dhaka"
                                            value={location}
                                            onChange={(e) => setLocation(e.target.value)}
                                            required
                                        />
                                    ) : (
                                        <div>
                                            <MapPicker onLocationSelect={(addr) => {
                                                setLocation(addr)
                                                setUseMap(false)
                                            }} />
                                            {location && (
                                                <div className="mt-2 small text-success">
                                                    Selected: <strong>{location}</strong>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-semibold">Budget (tk) <span className="text-danger">*</span></label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            placeholder="e.g. 2000"
                                            value={budget}
                                            onChange={(e) => setBudget(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-semibold">Duration <span className="text-danger">*</span></label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="e.g. 2 days"
                                            value={duration}
                                            onChange={(e) => setDuration(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">Start Date & Time</label>
                                    <input
                                        type="datetime-local"
                                        className="form-control"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                    />
                                </div>

                                <button type="submit" className="btn btn-primary w-100">
                                    Post Job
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

export default PostJob;
