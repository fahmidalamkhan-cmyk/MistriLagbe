import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const TYPE_ICON = {
    job_accepted:    '✅',
    job_declined:    '❌',
    job_application: '📝',
    hire_request:    '📬',
    general:         'ℹ️',
};

function CustomerNotifications() {
    const [notifications, setNotifications] = useState([])
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('userId')

    useEffect(() => {
        if (!userId) { navigate('/login'); return }
        axios.get(`http://localhost:5000/api/customer/notifications/${userId}`,
            { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setNotifications(res.data))
            .catch(() => alert('Failed to fetch notifications!'))
            .finally(() => setLoading(false))
    }, [])

    const markRead = (notificationId) =>
        axios.put(`http://localhost:5000/api/customer/notifications/${notificationId}/read`, {},
            { headers: { Authorization: `Bearer ${token}` } }).catch(() => {})

    const handleView = async (n) => {
        await markRead(n._id)
        const workerId = n.worker_id?._id || n.worker_id
        if (!workerId) return

        if (n.type === 'job_application') {
            const jobId = n.job_id?._id || n.job_id
            navigate(`/worker-profile/${workerId}?jobId=${jobId}&notificationId=${n._id}`)
        } else {
            navigate(`/worker-profile/${workerId}`)
        }
    }

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        })

    if (loading) return <p className="container mt-5">Loading notifications...</p>

    return (
        <div className="container mt-5 mb-5">
            <h2 className="mb-4">Your Notifications</h2>

            {notifications.length === 0 ? (
                <div className="alert alert-info">No notifications yet.</div>
            ) : (
                notifications.map(n => {
                    const workerId = n.worker_id?._id || n.worker_id
                    const isApplication = n.type === 'job_application'
                    return (
                        <div
                            key={n._id}
                            className={`card mb-3 p-3 ${!n.is_read ? 'border-primary border-2' : ''}`}
                            style={{ backgroundColor: n.is_read ? '#f8f9fa' : '#e7f3ff' }}>
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <h6 className={`mb-1 ${!n.is_read ? 'fw-bold' : ''}`}>
                                        {TYPE_ICON[n.type] || 'ℹ️'} {n.message}
                                    </h6>
                                    <small className="text-muted">{formatDate(n.sent_date)}</small>
                                </div>
                                {workerId && (
                                    <button
                                        className={`btn btn-sm ms-3 flex-shrink-0 ${isApplication ? 'btn-primary' : 'btn-outline-secondary'}`}
                                        onClick={() => handleView(n)}>
                                        {isApplication ? 'Review Applicant →' : 'View Profile →'}
                                    </button>
                                )}
                            </div>
                        </div>
                    )
                })
            )}

            <button className="btn btn-secondary mt-3" onClick={() => navigate('/dashboard')}>
                Back to Dashboard
            </button>
        </div>
    )
}

export default CustomerNotifications;
