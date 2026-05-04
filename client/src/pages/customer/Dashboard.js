import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Dashboard() {
    const navigate = useNavigate()
    const [role, setRole] = useState('')
    const [unreadCount, setUnreadCount] = useState(0)
    const [workerInboxCount, setWorkerInboxCount] = useState(0)
    const [contractorInboxCount, setContractorInboxCount] = useState(0)

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) { navigate('/login'); return }
        const userRole = localStorage.getItem('role')
        setRole(userRole)
        const userId = localStorage.getItem('userId')

        if (userRole === 'customer') {
            axios.get(`http://localhost:5000/api/customer/notifications-count/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setUnreadCount(res.data.unreadCount))
              .catch(() => {})
        }

        if (userRole === 'worker') {
            axios.get(`http://localhost:5000/api/workers/inbox/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => {
                const pending = res.data.filter(n => !n.is_read)
                setWorkerInboxCount(pending.length)
            }).catch(() => {})
        }

        if (userRole === 'contractor') {
            axios.get(`http://localhost:5000/api/contractors/inbox/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => {
                const pending = res.data.filter(n => !n.is_read)
                setContractorInboxCount(pending.length)
            }).catch(() => {})
        }
    }, [])

    return (
        <div className="container mt-5">
            <h2>Welcome to MistriLagbe! 🔨</h2>

            {/* Customer Dashboard */}
            {role === 'customer' && (
                <div>
                    {/* Notifications Section ✅ NEW */}
                    <div className="alert alert-info mt-3">
                        <div className="row align-items-center">
                            <div className="col-md-9">
                                <h6 className="mb-0">📬 You have {unreadCount} new notification{unreadCount !== 1 ? 's' : ''}!</h6>
                            </div>
                            <div className="col-md-3 text-end">
                                <button
                                    className="btn btn-sm btn-primary"
                                    onClick={() => navigate('/notifications')}>
                                    View Notifications →
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="row mt-4">
                        <div className="col-md-3">
                            <div className="card text-center p-3">
                                <h5>Post a Job</h5>
                                <button
                                    className="btn btn-primary mt-2"
                                    onClick={() => navigate('/post-job')}>
                                    Post Job
                                </button>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="card text-center p-3">
                                <h5>Browse Workers</h5>
                                <button
                                    className="btn btn-success mt-2"
                                    onClick={() => navigate('/browse-workers')}>
                                    Browse
                                </button>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="card text-center p-3">
                                <h5>Browse Contractors</h5>
                                <button
                                    className="btn btn-warning mt-2"
                                    onClick={() => navigate('/browse-contractors')}>
                                    Browse
                                </button>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="card text-center p-3">
                                <h5>Pricing Trends</h5>
                                <button
                                    className="btn btn-info mt-2"
                                    onClick={() => navigate('/pricing-trends')}>
                                    View Trends
                                </button>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="card text-center p-3">
                                <h5>My Jobs</h5>
                                <button
                                    className="btn btn-dark mt-2"
                                    onClick={() => navigate('/my-jobs')}>
                                    My Jobs
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Worker Dashboard */}
            {role === 'worker' && (
                <div>
                <div className="alert alert-info mt-3">
                    <div className="row align-items-center">
                        <div className="col-md-9">
                            <h6 className="mb-0">📬 You have {workerInboxCount} new notification{workerInboxCount !== 1 ? 's' : ''}!</h6>
                        </div>
                        <div className="col-md-3 text-end">
                            <button
                                className="btn btn-sm btn-primary"
                                onClick={() => navigate('/worker-inbox')}>
                                View Notifications →
                            </button>
                        </div>
                    </div>
                </div>
                <div className="row mt-4">
                    <div className="col-md-3">
                        <div className="card text-center p-3">
                            <h5>Profile</h5>
                            <button
                                className="btn btn-dark mt-2"
                                onClick={() => navigate('/set-profile')}>
                                Profile
                            </button>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center p-3">
                            <h5>Inbox</h5>
                            <button
                                className="btn btn-danger mt-2"
                                onClick={() => navigate('/worker-inbox')}>
                                Inbox
                            </button>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center p-3">
                            <h5>View Jobs</h5>
                            <button
                                className="btn btn-primary mt-2"
                                onClick={() => navigate('/view-jobs')}>
                                View Jobs
                            </button>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center p-3">
                            <h5>Current Jobs</h5>
                            <button
                                className="btn btn-warning mt-2"
                                onClick={() => navigate('/current-jobs')}>
                                Current Jobs
                            </button>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center p-3">
                            <h5>Job History</h5>
                            <button
                                className="btn btn-success mt-2"
                                onClick={() => navigate('/job-history')}>
                                Job History
                            </button>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center p-3">
                            <h5>Update Availability</h5>
                            <button
                                className="btn btn-info mt-2"
                                onClick={() => navigate('/update-availability')}>
                                Update
                            </button>
                        </div>
                    </div>
                </div>
                </div>
            )}

            {/* Contractor Dashboard */}
            {role === 'contractor' && (
                <div>
                    <div className="alert alert-info mt-3">
                        <div className="row align-items-center">
                            <div className="col-md-9">
                                <h6 className="mb-0">
                                    📬 You have {contractorInboxCount} new hire request{contractorInboxCount !== 1 ? 's' : ''}!
                                </h6>
                            </div>
                            <div className="col-md-3 text-end">
                                <button
                                    className="btn btn-sm btn-primary"
                                    onClick={() => navigate('/view-requests')}>
                                    View Requests →
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="row mt-4 g-3">
                        <div className="col-md-4">
                            <div className="card text-center p-3 h-100">
                                <h5>My Team</h5>
                                <p className="text-muted small">Add, remove, and edit workers.</p>
                                <button
                                    className="btn btn-primary mt-auto"
                                    onClick={() => navigate('/manage-workers')}>
                                    Manage Workers
                                </button>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card text-center p-3 h-100">
                                <h5>Hire Requests</h5>
                                <p className="text-muted small">Accept, decline, and assign workers.</p>
                                <button
                                    className="btn btn-success mt-auto"
                                    onClick={() => navigate('/view-requests')}>
                                    View Requests
                                </button>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card text-center p-3 h-100">
                                <h5>Assign Worker</h5>
                                <p className="text-muted small">Assign workers to accepted jobs.</p>
                                <button
                                    className="btn btn-warning mt-auto"
                                    onClick={() => navigate('/assign-worker')}>
                                    Assign Worker
                                </button>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card text-center p-3 h-100">
                                <h5>Market Demand</h5>
                                <p className="text-muted small">Browse open jobs across the market.</p>
                                <button
                                    className="btn btn-outline-primary mt-auto"
                                    onClick={() => navigate('/demand-overview')}>
                                    View Demand
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Admin Dashboard */}
            {role === 'admin' && (
                <div className="row mt-4">
                    <div className="col-md-3">
                        <div className="card text-center p-3">
                            <h5>View Users</h5>
                            <button
                                className="btn btn-primary mt-2"
                                onClick={() => navigate('/view-users')}>
                                View Users
                            </button>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center p-3">
                            <h5>Monitor Jobs</h5>
                            <button
                                className="btn btn-success mt-2"
                                onClick={() => navigate('/monitor-jobs')}>
                                Monitor
                            </button>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card text-center p-3">
                            <h5>Reports</h5>
                            <button
                                className="btn btn-info mt-2"
                                onClick={() => navigate('/reports')}>
                                Reports
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}

export default Dashboard;