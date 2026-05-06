import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function Navbar() {
    const [token, setToken] = useState(localStorage.getItem('token'))
    const navigate = useNavigate()
    const location = useLocation()

    // Re-read token on every route change (covers post-login and post-logout)
    useEffect(() => {
        setToken(localStorage.getItem('token'))
    }, [location])

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        localStorage.removeItem('role')
        localStorage.removeItem('workerId')
        localStorage.removeItem('contractorId')
        localStorage.removeItem('userName')
        setToken(null)
        navigate('/')
    }

    const navLink = (path, label) => {
        const isActive = location.pathname === path
        return (
            <li className="nav-item">
                <a href={path} style={{
                    fontWeight: '700',
                    color: isActive ? '#0d6efd' : '#333',
                    textDecoration: 'none',
                    padding: '8px 12px',
                    display: 'inline-block'
                }}>{label}</a>
            </li>
        )
    }

    return (
        <nav className="navbar navbar-expand-lg" style={{ backgroundColor: '#fff', borderBottom: '1px solid #e8e8e8' }}>
            <div className="container-fluid">
                <a className="navbar-brand fw-bold d-flex align-items-center gap-2" href="/">
                    <div style={{
                        width: '36px', height: '36px', backgroundColor: '#0d6efd',
                        borderRadius: '8px', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', color: '#fff', fontWeight: '800',
                        fontSize: '1.1rem', flexShrink: 0
                    }}>M</div>
                    <span style={{ fontWeight: '700', fontSize: '1.1rem', color: '#222' }}>MistriLagbe</span>
                </a>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                    {/* Left side links */}
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        {navLink('/', 'Home')}
                        {navLink('/about', 'About us')}
                        {token && navLink('/dashboard', 'Dashboard')}
                    </ul>

                    {/* Right side buttons */}
                    <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-center gap-2">
                        {!token && (
                            <>
                                <li className="nav-item">
                                    <a
                                        href="/login"
                                        className="btn btn-sm"
                                        style={{ backgroundColor: 'white', color: '#0d6efd', border: '1px solid #0d6efd' }}>
                                        Login
                                    </a>
                                </li>
                                <li className="nav-item">
                                    <a
                                        href="/register"
                                        className="btn btn-primary btn-sm"
                                        style={{ color: 'white' }}>
                                        Sign Up
                                    </a>
                                </li>
                            </>
                        )}

                        {token && (
                            <li className="nav-item">
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={handleLogout}>
                                    Logout
                                </button>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;