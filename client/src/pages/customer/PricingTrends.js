import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
    ComposedChart, Bar, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

function PricingTrends() {
    const [trends, setTrends] = useState([])
    const [loading, setLoading] = useState(true)
    const [keyword, setKeyword] = useState('')
    const [location, setLocation] = useState('')
    const [appliedKeyword, setAppliedKeyword] = useState('')
    const [appliedLocation, setAppliedLocation] = useState('')
    const navigate = useNavigate()
    const token = localStorage.getItem('token')

    const fetchTrends = useCallback(async (kw, loc) => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (kw)  params.set('keyword', kw)
            if (loc) params.set('location', loc)
            const res = await axios.get(
                `http://localhost:5000/api/jobs/pricing-trends?${params.toString()}`,
                { headers: { Authorization: `Bearer ${token}` } }
            )
            setTrends(res.data)
        } catch {
            alert('Failed to fetch pricing trends!')
        } finally {
            setLoading(false)
        }
    }, [token])

    useEffect(() => { fetchTrends('', '') }, [fetchTrends])

    const handleApply = (e) => {
        e.preventDefault()
        setAppliedKeyword(keyword)
        setAppliedLocation(location)
        fetchTrends(keyword, location)
    }

    const handleClear = () => {
        setKeyword('')
        setLocation('')
        setAppliedKeyword('')
        setAppliedLocation('')
        fetchTrends('', '')
    }

    const isFiltered = appliedKeyword || appliedLocation
    const totalJobs   = trends.reduce((s, t) => s + t.jobCount, 0)
    const totalBudget = trends.reduce((s, t) => s + t.totalBudget, 0)
    const avgBudget   = trends.length
        ? Math.round(trends.reduce((s, t) => s + t.avgBudget, 0) / trends.length)
        : 0

    // "Most customers paid X for a Y job last month in Z" insight
    const lastMonth = trends[trends.length - 1]
    const insightParts = []
    if (appliedKeyword) insightParts.push(appliedKeyword)
    const jobLabel = insightParts.length ? insightParts.join(' ') : 'similar'
    const locationLabel = appliedLocation || null

    return (
        <div className="container mt-5 mb-5">
            <h2 className="mb-1">Pricing Trends</h2>
            <p className="text-muted mb-4">Historical job pricing — filter by job type and area to see relevant benchmarks.</p>

            {/* Filter bar */}
            <form onSubmit={handleApply} className="card shadow-sm mb-4 p-3">
                <div className="row g-3 align-items-end">
                    <div className="col-md-5">
                        <label className="form-label fw-semibold small">Job Type</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. Electrician, Plumber"
                            value={keyword}
                            onChange={e => setKeyword(e.target.value)}
                        />
                    </div>
                    <div className="col-md-5">
                        <label className="form-label fw-semibold small">Area / Location</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. Mirpur, Dhaka"
                            value={location}
                            onChange={e => setLocation(e.target.value)}
                        />
                    </div>
                    <div className="col-md-2 d-flex gap-2">
                        <button type="submit" className="btn btn-primary w-100">Apply</button>
                        {isFiltered && (
                            <button type="button" className="btn btn-outline-secondary" onClick={handleClear} title="Clear">✕</button>
                        )}
                    </div>
                </div>
            </form>

            {/* Contextual insight */}
            {isFiltered && lastMonth && (
                <div className="alert alert-success py-2 mb-4">
                    Most customers paid <strong>Tk {lastMonth.avgBudget.toLocaleString()}</strong> for a {jobLabel} job
                    {locationLabel ? ` in ${locationLabel}` : ''} in <strong>{lastMonth.month}</strong>
                    {' '}({lastMonth.jobCount} job{lastMonth.jobCount !== 1 ? 's' : ''}).
                </div>
            )}

            {/* Summary cards */}
            <div className="row mb-4 g-3">
                <div className="col-sm-4">
                    <div className="card text-center p-3 bg-primary text-white">
                        <h4 className="mb-0">{totalJobs}</h4>
                        <p className="mb-0 small">{isFiltered ? 'Matching Jobs' : 'Total Jobs'}</p>
                    </div>
                </div>
                <div className="col-sm-4">
                    <div className="card text-center p-3 bg-success text-white">
                        <h4 className="mb-0">{totalBudget.toLocaleString()} tk</h4>
                        <p className="mb-0 small">Total Budget</p>
                    </div>
                </div>
                <div className="col-sm-4">
                    <div className="card text-center p-3 bg-warning text-dark">
                        <h4 className="mb-0">{avgBudget.toLocaleString()} tk</h4>
                        <p className="mb-0 small">Avg Budget / Month</p>
                    </div>
                </div>
            </div>

            {/* Chart */}
            {loading ? (
                <p className="text-muted">Loading chart...</p>
            ) : trends.length === 0 ? (
                <div className="alert alert-info">
                    No pricing data found{isFiltered ? ' for these filters' : ''}.
                    {isFiltered && (
                        <button className="btn btn-link p-0 ms-1" onClick={handleClear}>Clear filters</button>
                    )}
                </div>
            ) : (
                <div className="card p-4 shadow-sm">
                    <h5 className="mb-4 text-center">
                        Jobs &amp; Budget by Month
                        {isFiltered && (
                            <span className="text-muted fw-normal fs-6 ms-2">
                                — {[appliedKeyword, appliedLocation].filter(Boolean).join(', ')}
                            </span>
                        )}
                    </h5>
                    <ResponsiveContainer width="100%" height={380}>
                        <ComposedChart data={trends} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis yAxisId="left" orientation="left"
                                label={{ value: 'Jobs', angle: -90, position: 'insideLeft', offset: 10 }} />
                            <YAxis yAxisId="right" orientation="right"
                                tickFormatter={v => `${v.toLocaleString()} tk`}
                                label={{ value: 'Total Budget (tk)', angle: 90, position: 'insideRight', offset: 15 }} />
                            <Tooltip
                                formatter={(value, name) =>
                                    name.includes('tk') ? [`${value.toLocaleString()} tk`, name] : [value, name]
                                }
                            />
                            <Legend />
                            <Bar yAxisId="left" dataKey="jobCount" name="Jobs" fill="#4a90d9" barSize={40} />
                            <Line yAxisId="right" type="monotone" dataKey="totalBudget"
                                name="Total Budget (tk)" stroke="#e07b39" strokeWidth={2.5}
                                dot={{ r: 5 }} activeDot={{ r: 7 }} />
                        </ComposedChart>
                    </ResponsiveContainer>

                    {/* Monthly breakdown table */}
                    <h6 className="mt-4 mb-3">Monthly Breakdown</h6>
                    <div className="table-responsive">
                        <table className="table table-bordered table-hover text-center">
                            <thead className="table-dark">
                                <tr>
                                    <th>Month</th>
                                    <th>Jobs</th>
                                    <th>Total Budget (tk)</th>
                                    <th>Avg Budget (tk)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {trends.map((t, i) => (
                                    <tr key={i}>
                                        <td>{t.month}</td>
                                        <td>{t.jobCount}</td>
                                        <td>{t.totalBudget.toLocaleString()}</td>
                                        <td>{t.avgBudget.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <button className="btn btn-secondary mt-4" onClick={() => navigate('/dashboard')}>
                Back to Dashboard
            </button>
        </div>
    )
}

export default PricingTrends;
