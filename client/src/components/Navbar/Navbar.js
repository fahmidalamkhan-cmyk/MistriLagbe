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
        setToken(null)
        navigate('/')
    }

    return (
        <nav className="navbar navbar-expand-lg" style={{ backgroundColor: '#c8a2c8' }}>
            <div className="container-fluid">
                <a className="navbar-brand fw-bold" href="/">MistriLagbe</a>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                    {/* Left side links */}
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        <li className="nav-item">
                            <a className="nav-link" href="/">Home</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="/">About us</a>
                        </li>

                        {!token && (
                            <>
                                <li className="nav-item">
                                    <a className="nav-link" href="/login">Login</a>
                                </li>
                                <li className="nav-item">
                                    <a className="nav-link" href="/register">Register</a>
                                </li>
                            </>
                        )}

                        {token && (
                            <li className="nav-item">
                                <a className="nav-link" href="/dashboard">Dashboard</a>
                            </li>
                        )}
                    </ul>

                    {/* Right side: Logout button */}
                    {token && (
                        <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
                            <li className="nav-item">
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={handleLogout}>
                                    Logout
                                </button>
                            </li>
                        </ul>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;