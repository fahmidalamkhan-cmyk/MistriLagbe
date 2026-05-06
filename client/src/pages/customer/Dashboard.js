import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Dashboard() {
    const navigate  = useNavigate()
    const [role,                setRole]                = useState('')
    const [userName,            setUserName]            = useState('')
    const [unreadCount,         setUnreadCount]         = useState(0)
    const [workerInboxCount,    setWorkerInboxCount]    = useState(0)
    const [contractorInboxCount,setContractorInboxCount]= useState(0)
    const [recentJobs,          setRecentJobs]          = useState([])
    const [hireRequests,        setHireRequests]        = useState([])
    const [workerProfile,       setWorkerProfile]       = useState(null)
    const [contractorWorkerCount, setContractorWorkerCount] = useState(0)
    const [acceptedJobsCount,   setAcceptedJobsCount]   = useState(0)
    const [openJobsCount,       setOpenJobsCount]       = useState(0)
    const [totalUsersCount,     setTotalUsersCount]     = useState(0)
    const [activeJobsCount,     setActiveJobsCount]     = useState(0)
    const [reportsCount,        setReportsCount]        = useState(0)
    const [complaintsCount,     setComplaintsCount]     = useState(0)

    useEffect(() => {
        const token    = localStorage.getItem('token')
        if (!token) { navigate('/login'); return }
        const userRole = localStorage.getItem('role')
        const userId   = localStorage.getItem('userId')
        const name     = localStorage.getItem('userName')
        setRole(userRole)
        setUserName(name || 'User')

        if (userRole === 'customer') {
            axios.get(`http://localhost:5000/api/customer/notifications-count/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setUnreadCount(res.data.unreadCount)).catch(() => {})

            axios.get(`http://localhost:5000/api/customer/my-jobs/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setRecentJobs(res.data)).catch(() => {})

            axios.get(`http://localhost:5000/api/customer/notifications/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => {
                const requests = res.data.filter(n => n.type === 'job_application').slice(0, 3)
                setHireRequests(requests)
            }).catch(() => {})
        }

        if (userRole === 'worker') {
            const wId = localStorage.getItem('workerId')

            axios.get(`http://localhost:5000/api/workers/inbox/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => {
                const pending = res.data.filter(n => !n.is_read)
                setWorkerInboxCount(pending.length)
                setHireRequests(res.data.slice(0, 3))
            }).catch(() => {})

            axios.get(`http://localhost:5000/api/workers/${wId}/assigned-jobs`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setRecentJobs(res.data)).catch(() => {})

            axios.get(`http://localhost:5000/api/workers/${wId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setWorkerProfile(res.data)).catch(() => {})
        }

        if (userRole === 'contractor') {
            const contractorId = localStorage.getItem('contractorId')

            axios.get(`http://localhost:5000/api/contractors/inbox/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => {
                const pending = res.data.filter(n => !n.is_read)
                setContractorInboxCount(pending.length)
                setHireRequests(res.data.slice(0, 3))
            }).catch(() => {})

            axios.get(`http://localhost:5000/api/contractors/workers/${contractorId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setContractorWorkerCount(res.data.length)).catch(() => {})

            axios.get(`http://localhost:5000/api/contractors/accepted-jobs/${contractorId}`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setAcceptedJobsCount(res.data.length)).catch(() => {})

            axios.get(`http://localhost:5000/api/jobs/open-listings`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setOpenJobsCount(res.data.length)).catch(() => {})
        }

        if (userRole === 'admin') {
            axios.get(`http://localhost:5000/api/admin/users`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setTotalUsersCount(res.data.length)).catch(() => {})

            axios.get(`http://localhost:5000/api/admin/jobs`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => {
                const active = res.data.filter(j => j.status === 'open' || j.status === 'accepted')
                setActiveJobsCount(active.length)
            }).catch(() => {})

            axios.get(`http://localhost:5000/api/admin/reports`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setReportsCount(Array.isArray(res.data) ? res.data.length : 1)).catch(() => {})

            axios.get(`http://localhost:5000/api/admin/complaints`, {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => setComplaintsCount(res.data.length)).catch(() => {})
        }
    }, [])

    // ── Sidebar nav items ──
    const navItems = {
        customer: [
            { label: 'Dashboard',          path: '/dashboard',          icon: '🏠' },
            { label: 'Post a Job',         path: '/post-job',           icon: '📋' },
            { label: 'My Jobs',            path: '/my-jobs',            icon: '💼' },
            { label: 'Hire Requests',      path: '/notifications',      icon: '📨', badge: unreadCount },
            { label: 'Browse Workers',     path: '/browse-workers',     icon: '👷' },
            { label: 'Browse Contractors', path: '/browse-contractors', icon: '🏗️' },
            { label: 'Pricing Trends',     path: '/pricing-trends',     icon: '📊' },
            { label: 'Notifications',      path: '/notifications',      icon: '🔔', badge: unreadCount },
        ],
        worker: [
            { label: 'Dashboard',           path: '/dashboard',           icon: '🏠' },
            { label: 'Profile',             path: '/set-profile',         icon: '👤' },
            { label: 'Inbox',               path: '/worker-inbox',        icon: '📥', badge: workerInboxCount },
            { label: 'View Jobs',           path: '/view-jobs',           icon: '🔍' },
            { label: 'Current Jobs',        path: '/current-jobs',        icon: '⚡' },
            { label: 'Job History',         path: '/job-history',         icon: '📜' },
            { label: 'Update Availability', path: '/update-availability', icon: '📅' },
        ],
        contractor: [
            { label: 'Dashboard',       path: '/dashboard',       icon: '🏠' },
            { label: 'Manage Workers',  path: '/manage-workers',  icon: '👷' },
            { label: 'View Requests',   path: '/view-requests',   icon: '📨', badge: contractorInboxCount },
            { label: 'Assign Worker',   path: '/assign-worker',   icon: '🔧' },
            { label: 'Demand Overview', path: '/demand-overview', icon: '📊' },
        ],
        admin: [
            { label: 'Dashboard',    path: '/dashboard',    icon: '🏠' },
            { label: 'View Users',   path: '/view-users',   icon: '👥' },
            { label: 'Monitor Jobs', path: '/monitor-jobs', icon: '🔍' },
            { label: 'Reports',      path: '/reports',      icon: '📊' },
        ],
    }

    // ── Quick actions ──
    const quickActions = {
        customer: [
            { label: 'Post a New Job',     sub: 'Find the right worker',    path: '/post-job',           color: '#0d6efd', icon: '📋' },
            { label: 'Browse Workers',     sub: 'Find skilled workers',     path: '/browse-workers',     color: '#198754', icon: '👷' },
            { label: 'Browse Contractors', sub: 'Find trusted contractors', path: '/browse-contractors', color: '#fd7e14', icon: '🏗️' },
            { label: 'Pricing Trends',     sub: 'Check market rates',       path: '/pricing-trends',     color: '#6f42c1', icon: '📊' },
        ],
        worker: [
            { label: 'View Available Jobs', sub: 'Browse open listings',  path: '/view-jobs',           color: '#0d6efd', icon: '🔍' },
            { label: 'Current Jobs',        sub: 'Jobs in progress',      path: '/current-jobs',        color: '#198754', icon: '⚡' },
            { label: 'Update Profile',      sub: 'Edit your details',     path: '/set-profile',         color: '#fd7e14', icon: '👤' },
            { label: 'Job History',         sub: 'Past completed jobs',   path: '/job-history',         color: '#6f42c1', icon: '📜' },
        ],
        contractor: [
            { label: 'Manage Workers',  sub: 'Add or remove workers',  path: '/manage-workers',  color: '#0d6efd', icon: '👷' },
            { label: 'View Requests',   sub: 'Accept or decline',      path: '/view-requests',   color: '#198754', icon: '📨' },
            { label: 'Assign Worker',   sub: 'Assign to accepted jobs', path: '/assign-worker',  color: '#fd7e14', icon: '🔧' },
            { label: 'Demand Overview', sub: 'Browse open market',     path: '/demand-overview', color: '#6f42c1', icon: '📊' },
        ],
        admin: [
            { label: 'View Users',   sub: 'Manage all users',    path: '/view-users',   color: '#0d6efd', icon: '👥' },
            { label: 'Monitor Jobs', sub: 'Track all jobs',      path: '/monitor-jobs', color: '#198754', icon: '🔍' },
            { label: 'Reports',      sub: 'View system reports', path: '/reports',      color: '#6f42c1', icon: '📊' },
        ],
    }

    const roleLabel   = { customer: 'Customer', worker: 'Worker', contractor: 'Contractor', admin: 'Admin' }
    const sidebarItems = navItems[role]      || []
    const actions      = quickActions[role]  || []
    const notifBadge   = role === 'customer' ? unreadCount : role === 'worker' ? workerInboxCount : contractorInboxCount
    const initial      = userName.charAt(0).toUpperCase()

    const statusBadge = (status) => {
        const map = { open: '#ffc107', accepted: '#0d6efd', ongoing: '#17a2b8', completed: '#198754', declined: '#dc3545' }
        return (
            <span style={{
                backgroundColor: map[status] || '#6c757d', color: '#fff',
                borderRadius: '20px', padding: '2px 10px', fontSize: '0.72rem', fontWeight: '600'
            }}>
                {status?.charAt(0).toUpperCase() + status?.slice(1)}
            </span>
        )
    }

    const timeAgo = (date) => {
        if (!date) return ''
        const diff = Math.floor((Date.now() - new Date(date)) / 60000)
        if (diff < 60) return `${diff} min ago`
        if (diff < 1440) return `${Math.floor(diff / 60)} hr ago`
        return `${Math.floor(diff / 1440)} days ago`
    }

    const jobIcons = { Electrician: '⚡', Plumber: '🔧', Painter: '🖌️', Mason: '🧱', Carpenter: '🪚', Cleaner: '🧹' }
    const jobIcon  = (title) => {
        const match = Object.keys(jobIcons).find(k => title?.toLowerCase().includes(k.toLowerCase()))
        return match ? jobIcons[match] : '💼'
    }

    // ── Worker: total earnings + profile completion ──
    const totalEarnings = recentJobs
        .filter(j => j.status === 'completed')
        .reduce((sum, j) => sum + (j.budget || 0), 0)

    const profileChecks = [
        { label: 'Basic Information', done: !!(workerProfile?.phone && workerProfile?.location) },
        { label: 'Work Experience',   done: !!(workerProfile?.experience)                        },
        { label: 'Skills Added',      done: !!(workerProfile?.skills?.length > 0)                },
        { label: 'Profile Photo',     done: !!(workerProfile?.profilePicture)                    },
    ]
    const profilePct = Math.round((profileChecks.filter(c => c.done).length / profileChecks.length) * 100)

    // ── Stat calculations (from already-fetched data, no new API calls) ──
    const activeJobs      = recentJobs.filter(j => j.status === 'open' || j.status === 'accepted').length
    const totalApplicants = recentJobs.reduce((sum, j) => sum + (j.applicants?.length || 0), 0)
    const jobsCompleted   = recentJobs.filter(j => j.status === 'completed').length
    const totalSpent      = recentJobs.filter(j => j.status === 'completed').reduce((sum, j) => sum + (j.budget || 0), 0)

    const workerActiveJobs    = recentJobs.filter(j => j.status === 'accepted' || j.status === 'ongoing').length
    const workerCompletedJobs = recentJobs.filter(j => j.status === 'completed').length

    const statCards = {
        customer: [
            { icon: '💼', bg: '#e8f0fe', iconColor: '#0d6efd', label: 'Active Jobs',       value: activeJobs,      sub: `${activeJobs > 0 ? activeJobs + ' in progress' : 'No active jobs'}` },
            { icon: '👥', bg: '#e6f4ea', iconColor: '#198754', label: 'Total Applicants',  value: totalApplicants, sub: 'Across all jobs'    },
            { icon: '✅', bg: '#fff3e0', iconColor: '#fd7e14', label: 'Jobs Completed',    value: jobsCompleted,   sub: 'This month'         },
            { icon: '💰', bg: '#f3e8fd', iconColor: '#6f42c1', label: 'Total Spent',       value: `৳ ${totalSpent.toLocaleString()}`, sub: 'This month' },
        ],
        worker: [
            { icon: '⚡', bg: '#e8f0fe', iconColor: '#0d6efd', label: 'Active Jobs',    value: workerActiveJobs,                       sub: 'In progress' },
            { icon: '💰', bg: '#e6f4ea', iconColor: '#198754', label: 'Total Earnings', value: `৳ ${totalEarnings.toLocaleString()}`,  sub: 'This month'  },
            { icon: '✅', bg: '#fff3e0', iconColor: '#fd7e14', label: 'Jobs Completed', value: workerCompletedJobs,                    sub: 'Total'       },
            { icon: '📅', bg: '#f3e8fd', iconColor: '#6f42c1', label: 'Total Jobs',     value: recentJobs.length,                      sub: 'All time'    },
        ],
        contractor: [
            { icon: '📨', bg: '#e8f0fe', iconColor: '#0d6efd', label: 'Hire Requests', value: contractorInboxCount,  sub: 'Pending'    },
            { icon: '👷', bg: '#e6f4ea', iconColor: '#198754', label: 'My Workers',    value: contractorWorkerCount, sub: 'Team size'  },
            { icon: '🔧', bg: '#fff3e0', iconColor: '#fd7e14', label: 'Assign Worker', value: acceptedJobsCount,     sub: 'Pending jobs'},
            { icon: '📊', bg: '#f3e8fd', iconColor: '#6f42c1', label: 'Market Demand', value: openJobsCount,         sub: 'Open jobs'  },
        ],
        admin: [
            { icon: '👥', bg: '#e8f0fe', iconColor: '#0d6efd', label: 'Total Users',  value: totalUsersCount,  sub: 'Registered'  },
            { icon: '🔍', bg: '#e6f4ea', iconColor: '#198754', label: 'Active Jobs',  value: activeJobsCount,  sub: 'On platform' },
            { icon: '📊', bg: '#fff3e0', iconColor: '#fd7e14', label: 'Reports',      value: reportsCount,     sub: 'Generated'   },
            { icon: '⚠️', bg: '#f3e8fd', iconColor: '#6f42c1', label: 'Complaints',   value: complaintsCount,  sub: 'Open'        },
        ],
    }
    const stats = statCards[role] || []

    return (
        <div style={{ display: 'flex', minHeight: 'calc(100vh - 56px)', backgroundColor: '#f5f7fa' }}>

            {/* ── SIDEBAR ── */}
            <div style={{
                width: '230px', minWidth: '230px', backgroundColor: '#fff',
                borderRight: '1px solid #e8e8e8', display: 'flex',
                flexDirection: 'column', padding: '16px 0'
            }}>
                {sidebarItems.map(item => {
                    const isActive = window.location.pathname === item.path
                    return (
                        <button key={item.label} onClick={() => navigate(item.path)} style={{
                            display: 'flex', alignItems: 'center', gap: '10px',
                            padding: '10px 20px', border: 'none',
                            background: isActive ? '#e8f0fe' : 'transparent',
                            color: isActive ? '#0d6efd' : '#444',
                            fontWeight: isActive ? '600' : '400',
                            cursor: 'pointer', textAlign: 'left', width: '100%',
                            borderLeft: isActive ? '3px solid #0d6efd' : '3px solid transparent',
                            fontSize: '0.9rem'
                        }}>
                            <span>{item.icon}</span>
                            <span style={{ flex: 1 }}>{item.label}</span>
                            {item.badge > 0 && (
                                <span className="badge bg-primary rounded-pill" style={{ fontSize: '0.7rem' }}>
                                    {item.badge}
                                </span>
                            )}
                        </button>
                    )
                })}

                {/* Need Help */}
                <div style={{
                    margin: 'auto 12px 12px',
                    backgroundColor: '#0d6efd', borderRadius: '12px',
                    padding: '16px', color: '#fff'
                }}>
                    <div className="fw-bold mb-1" style={{ fontSize: '0.9rem' }}>Need Help?</div>
                    <div style={{ fontSize: '0.75rem', marginBottom: '10px', opacity: 0.85 }}>
                        We're here to help you
                    </div>
                    <button className="btn btn-light btn-sm w-100" style={{ fontSize: '0.8rem' }}>
                        Contact Support
                    </button>
                </div>
            </div>

            {/* ── MAIN CONTENT ── */}
            <div style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>

                {/* ── TOP BAR ── */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h4 className="fw-bold mb-0">Welcome back, {userName}! 👋</h4>
                        <p className="text-muted small mb-0">Here's what's happening with your jobs today.</p>
                    </div>

                    {/* Right side: search + bell + user */}
                    <div className="d-flex align-items-center gap-3">
                        {/* Search icon */}
                        <div style={{
                            width: '36px', height: '36px', borderRadius: '50%',
                            backgroundColor: '#fff', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
                            cursor: 'pointer', fontSize: '1rem'
                        }}>🔍</div>

                        {/* Notification bell */}
                        <div
                            style={{ position: 'relative', cursor: 'pointer' }}
                            onClick={() => navigate(role === 'worker' ? '/worker-inbox' : '/notifications')}>
                            <div style={{
                                width: '36px', height: '36px', borderRadius: '50%',
                                backgroundColor: '#fff', display: 'flex', alignItems: 'center',
                                justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
                                fontSize: '1rem'
                            }}>🔔</div>
                            {notifBadge > 0 && (
                                <span style={{
                                    position: 'absolute', top: '-4px', right: '-4px',
                                    backgroundColor: '#0d6efd', color: '#fff',
                                    borderRadius: '50%', width: '18px', height: '18px',
                                    fontSize: '0.65rem', fontWeight: '700',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}>{notifBadge}</span>
                            )}
                        </div>

                        {/* User avatar + name + role */}
                        <div className="d-flex align-items-center gap-2" style={{ cursor: 'pointer' }}>
                            <div style={{
                                width: '38px', height: '38px', borderRadius: '50%',
                                backgroundColor: '#0d6efd', color: '#fff',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontWeight: '700', fontSize: '1rem'
                            }}>{initial}</div>
                            <div>
                                <div style={{ fontWeight: '600', fontSize: '0.88rem', lineHeight: 1.2 }}>{userName}</div>
                                <div style={{ color: '#888', fontSize: '0.75rem' }}>{roleLabel[role]}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── STAT CARDS ── */}
                <div className="row g-3 mb-4">
                    {stats.map(s => (
                        <div className="col-6 col-lg-3" key={s.label}>
                            <div className="bg-white rounded-3 p-3 shadow-sm d-flex align-items-center gap-3">
                                <div style={{
                                    width: '52px', height: '52px', borderRadius: '14px',
                                    backgroundColor: s.bg, display: 'flex',
                                    alignItems: 'center', justifyContent: 'center',
                                    fontSize: '1.5rem', flexShrink: 0
                                }}>{s.icon}</div>
                                <div>
                                    <div style={{ fontSize: '1.4rem', fontWeight: '700', lineHeight: 1.1 }}>{s.value}</div>
                                    <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#333' }}>{s.label}</div>
                                    <div style={{ fontSize: '0.72rem', color: s.iconColor, fontWeight: '500' }}>{s.sub}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── THREE COLUMN LAYOUT ── */}
                <div className="row g-3">

                    {/* ── LEFT: Recent Job Posts ── */}
                    <div className="col-lg-5">
                        <div className="bg-white rounded-3 shadow-sm p-3 mb-3">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="fw-bold mb-0">
                                    {role === 'worker' ? 'Assigned Jobs' : 'Recent Job Posts'}
                                </h6>
                                <button
                                    className="btn btn-link btn-sm p-0 text-decoration-none"
                                    style={{ color: '#0d6efd' }}
                                    onClick={() => navigate(role === 'worker' ? '/current-jobs' : '/my-jobs')}>
                                    View All
                                </button>
                            </div>

                            {recentJobs.length === 0 ? (
                                <p className="text-muted small text-center py-3">No jobs yet.</p>
                            ) : (
                                recentJobs.map(job => (
                                    <div key={job._id} className="d-flex align-items-center gap-3 mb-3 pb-3"
                                        style={{ borderBottom: '1px solid #f0f0f0' }}>
                                        {/* Job icon */}
                                        <div style={{
                                            width: '40px', height: '40px', borderRadius: '10px',
                                            backgroundColor: '#e8f0fe', display: 'flex',
                                            alignItems: 'center', justifyContent: 'center',
                                            fontSize: '1.1rem', flexShrink: 0
                                        }}>{jobIcon(job.title)}</div>

                                        {/* Details */}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div className="fw-semibold" style={{ fontSize: '0.88rem' }}>{job.title}</div>
                                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                📍 {job.location}
                                            </div>
                                            <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                                                {new Date(job.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </div>
                                        </div>

                                        {/* Applicants badge / status */}
                                        <div className="text-end" style={{ flexShrink: 0 }}>
                                            {job.applicants?.length > 0 && (
                                                <span style={{
                                                    backgroundColor: '#e8f0fe', color: '#0d6efd',
                                                    borderRadius: '20px', padding: '2px 10px',
                                                    fontSize: '0.72rem', fontWeight: '600', display: 'block', marginBottom: '4px'
                                                }}>
                                                    {job.applicants.length} Applicant{job.applicants.length !== 1 ? 's' : ''}
                                                </span>
                                            )}
                                            {statusBadge(job.status)}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* ── MIDDLE: Hire Requests / Inbox ── */}
                    <div className="col-lg-4">
                        <div className="bg-white rounded-3 shadow-sm p-3 mb-3">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="fw-bold mb-0">
                                    {role === 'worker' ? 'Hire Requests' : 'Hire Requests'}
                                </h6>
                                <button
                                    className="btn btn-link btn-sm p-0 text-decoration-none"
                                    style={{ color: '#0d6efd' }}
                                    onClick={() => navigate(role === 'worker' ? '/worker-inbox' : '/notifications')}>
                                    View All
                                </button>
                            </div>

                            {hireRequests.length === 0 ? (
                                <p className="text-muted small text-center py-3">No requests yet.</p>
                            ) : (
                                hireRequests.map(n => {
                                    const workerName = n.worker_id?.user?.name || n.customer_id?.name || 'Worker'
                                    const workerInitial = workerName.charAt(0).toUpperCase()
                                    return (
                                        <div key={n._id} className="d-flex align-items-center gap-2 mb-3 pb-3"
                                            style={{ borderBottom: '1px solid #f0f0f0' }}>
                                            {/* Avatar */}
                                            <div style={{
                                                width: '38px', height: '38px', borderRadius: '50%',
                                                backgroundColor: '#c8a2c8', color: '#fff', flexShrink: 0,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontWeight: '700', fontSize: '0.95rem'
                                            }}>{workerInitial}</div>

                                            {/* Info */}
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div className="fw-semibold" style={{ fontSize: '0.85rem' }}>{workerName}</div>
                                                <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                                                    {n.job_id?.title || 'Job request'}
                                                </div>
                                                <div style={{ color: '#aaa', fontSize: '0.7rem' }}>{timeAgo(n.sent_date)}</div>
                                            </div>

                                            {/* Actions */}
                                            <div className="d-flex gap-1" style={{ flexShrink: 0 }}>
                                                <button
                                                    className="btn btn-outline-secondary btn-sm"
                                                    style={{ fontSize: '0.72rem', padding: '2px 8px' }}
                                                    onClick={() => navigate(role === 'worker' ? '/worker-inbox' : '/notifications')}>
                                                    View
                                                </button>
                                                <button
                                                    className="btn btn-success btn-sm"
                                                    style={{ fontSize: '0.72rem', padding: '2px 8px' }}
                                                    onClick={() => navigate(role === 'worker' ? '/worker-inbox' : '/notifications')}>
                                                    Accept
                                                </button>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                        </div>
                    </div>

                    {/* ── RIGHT: Quick Actions + Profile Summary (worker only) ── */}
                    <div className="col-lg-3">
                        <div className="bg-white rounded-3 shadow-sm p-3 mb-3">
                            <h6 className="fw-bold mb-3">Quick Actions</h6>
                            {actions.map(a => (
                                <div
                                    key={a.label}
                                    className="d-flex align-items-center gap-2 mb-3 pb-2"
                                    style={{ borderBottom: '1px solid #f5f5f5', cursor: 'pointer' }}
                                    onClick={() => navigate(a.path)}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ color: a.color, fontWeight: '600', fontSize: '0.85rem' }}>{a.label}</div>
                                        <div className="text-muted" style={{ fontSize: '0.73rem' }}>{a.sub}</div>
                                    </div>
                                    <div style={{
                                        width: '34px', height: '34px', borderRadius: '8px',
                                        backgroundColor: a.color, display: 'flex',
                                        alignItems: 'center', justifyContent: 'center',
                                        fontSize: '1rem', flexShrink: 0
                                    }}>{a.icon}</div>
                                </div>
                            ))}
                        </div>

                        {/* Profile Summary — worker only */}
                        {role === 'worker' && (
                            <div className="bg-white rounded-3 shadow-sm p-3">
                                <h6 className="fw-bold mb-3">Profile Summary</h6>

                                {/* Circular progress */}
                                <div className="d-flex align-items-center gap-3 mb-3">
                                    <div style={{ position: 'relative', width: '70px', height: '70px', flexShrink: 0 }}>
                                        <svg width="70" height="70" viewBox="0 0 70 70">
                                            <circle cx="35" cy="35" r="29"
                                                fill="none" stroke="#e8e8e8" strokeWidth="6" />
                                            <circle cx="35" cy="35" r="29"
                                                fill="none" stroke="#198754" strokeWidth="6"
                                                strokeDasharray={`${2 * Math.PI * 29}`}
                                                strokeDashoffset={`${2 * Math.PI * 29 * (1 - profilePct / 100)}`}
                                                strokeLinecap="round"
                                                transform="rotate(-90 35 35)" />
                                        </svg>
                                        <div style={{
                                            position: 'absolute', top: '50%', left: '50%',
                                            transform: 'translate(-50%, -50%)',
                                            fontSize: '0.8rem', fontWeight: '700', color: '#333'
                                        }}>{profilePct}%</div>
                                    </div>
                                    <div>
                                        <div className="fw-bold" style={{ fontSize: '0.88rem' }}>Profile Complete</div>
                                        <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                                            Complete your profile to get more jobs
                                        </div>
                                    </div>
                                </div>

                                {/* Vertical checklist */}
                                <div className="d-flex flex-column gap-2">
                                    {profileChecks.map(c => (
                                        <div key={c.label} className="d-flex align-items-center gap-2">
                                            <div style={{
                                                width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                                                backgroundColor: c.done ? '#198754' : 'transparent',
                                                border: c.done ? 'none' : '2px solid #ccc',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: '#fff', fontSize: '0.7rem'
                                            }}>{c.done ? '✓' : ''}</div>
                                            <span style={{ fontSize: '0.82rem', color: c.done ? '#333' : '#aaa' }}>
                                                {c.label}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                </div>

            </div>
        </div>
    )
}

export default Dashboard;
