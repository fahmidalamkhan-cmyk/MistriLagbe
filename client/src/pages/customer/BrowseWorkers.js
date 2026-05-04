import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import WorkerCard from '../../components/WorkerCard/WorkerCard';

function BrowseWorkers() {
    const [workers, setWorkers] = useState([])
    const [skillFilter, setSkillFilter] = useState('')
    const [locationFilter, setLocationFilter] = useState('')
    const [availabilityFilter, setAvailabilityFilter] = useState('all')
    const [compareList, setCompareList] = useState([])
    const navigate = useNavigate()

    useEffect(() => {
        const fetchWorkers = async () => {
            try {
                const token = localStorage.getItem('token')
                const response = await axios.get('http://localhost:5000/api/workers', {
                    headers: { Authorization: `Bearer ${token}` }
                })
                setWorkers(response.data)
            } catch {
                alert('Failed to fetch workers!')
            }
        }
        fetchWorkers()
    }, [])

    const filtered = workers.filter(w => {
        const skillMatch = skillFilter.trim() === '' ||
            w.skills?.some(s => s.toLowerCase().includes(skillFilter.toLowerCase()))
        const locationMatch = locationFilter.trim() === '' ||
            w.location?.toLowerCase().includes(locationFilter.toLowerCase())
        const availMatch = availabilityFilter === 'all' ||
            w.availability === availabilityFilter
        return skillMatch && locationMatch && availMatch
    })

    const clearFilters = () => {
        setSkillFilter('')
        setLocationFilter('')
        setAvailabilityFilter('all')
    }

    const toggleCompare = (id) => {
        setCompareList(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 3 ? [...prev, id] : prev
        )
    }

    const hasActiveFilter = skillFilter || locationFilter || availabilityFilter !== 'all'

    return (
        <div className="container mt-5 mb-5">
            <h2 className="mb-4">Browse Workers</h2>

            {/* Filter bar */}
            <div className="card shadow-sm mb-4 p-3">
                <div className="row g-3 align-items-end">
                    <div className="col-md-4">
                        <label className="form-label fw-semibold small">Job Type / Skill</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. Plumber, Electrician"
                            value={skillFilter}
                            onChange={e => setSkillFilter(e.target.value)}
                        />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label fw-semibold small">Location</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. Mirpur, Dhaka"
                            value={locationFilter}
                            onChange={e => setLocationFilter(e.target.value)}
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label fw-semibold small">Availability</label>
                        <select
                            className="form-select"
                            value={availabilityFilter}
                            onChange={e => setAvailabilityFilter(e.target.value)}>
                            <option value="all">All</option>
                            <option value="available">Available</option>
                            <option value="busy">Busy</option>
                            <option value="on_leave">On Leave</option>
                        </select>
                    </div>
                    <div className="col-md-1 d-flex align-items-end">
                        {hasActiveFilter && (
                            <button
                                className="btn btn-outline-secondary w-100"
                                onClick={clearFilters}
                                title="Clear filters">
                                ✕
                            </button>
                        )}
                    </div>
                </div>

                {hasActiveFilter && (
                    <p className="text-muted small mt-2 mb-0">
                        Showing {filtered.length} of {workers.length} workers
                    </p>
                )}
            </div>

            {/* Results */}
            <div className="row">
                {filtered.length === 0 ? (
                    <div className="col">
                        <div className="alert alert-info">
                            No workers match your filters.{' '}
                            <button className="btn btn-link p-0" onClick={clearFilters}>
                                Clear filters
                            </button>
                        </div>
                    </div>
                ) : (
                    filtered.map(worker => {
                        const inList = compareList.includes(worker._id)
                        const listFull = compareList.length >= 3 && !inList
                        return (
                            <div className="col-md-4 mb-3" key={worker._id}>
                                <div className="position-relative h-100">
                                    <WorkerCard worker={worker} />
                                    <div className="mt-2">
                                        <button
                                            className={`btn btn-sm w-100 ${inList ? 'btn-success' : 'btn-outline-secondary'}`}
                                            onClick={() => toggleCompare(worker._id)}
                                            disabled={listFull}
                                            title={listFull ? 'Max 3 workers can be compared' : ''}>
                                            {inList ? '✓ Added to Compare' : listFull ? 'Compare list full' : '+ Add to Compare'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>

            <button
                className="btn btn-secondary mt-3"
                onClick={() => navigate('/dashboard')}>
                Back to Dashboard
            </button>

            {/* Sticky compare bar */}
            {compareList.length >= 2 && (
                <div
                    className="position-fixed bottom-0 start-0 end-0 bg-dark text-white p-3 d-flex align-items-center justify-content-between shadow-lg"
                    style={{ zIndex: 1050 }}>
                    <div className="d-flex align-items-center gap-3">
                        <span className="fw-semibold">Comparing {compareList.length} workers:</span>
                        {compareList.map(id => {
                            const w = workers.find(x => x._id === id)
                            return w ? (
                                <span key={id} className="badge bg-light text-dark d-flex align-items-center gap-1 px-2 py-1">
                                    {w.user?.name}
                                    <button
                                        className="btn-close btn-close-dark ms-1"
                                        style={{ fontSize: '0.6rem' }}
                                        onClick={() => toggleCompare(id)}
                                    />
                                </span>
                            ) : null
                        })}
                    </div>
                    <div className="d-flex gap-2">
                        <button
                            className="btn btn-outline-light btn-sm"
                            onClick={() => setCompareList([])}>
                            Clear
                        </button>
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={() => navigate(`/compare-workers?ids=${compareList.join(',')}`)}>
                            Compare Now →
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default BrowseWorkers;
