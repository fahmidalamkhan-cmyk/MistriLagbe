import { useNavigate } from 'react-router-dom';

function Home() {
    const navigate = useNavigate()

    const services = [
        { icon: '⚡', name: 'Electrician',  count: '1200+ Workers' },
        { icon: '🔧', name: 'Plumber',      count: '950+ Workers'  },
        { icon: '🖌️', name: 'Painter',      count: '800+ Workers'  },
        { icon: '🧹', name: 'Cleaner',      count: '600+ Workers'  },
        { icon: '🧱', name: 'Mason',        count: '700+ Workers'  },
        { icon: '🪚', name: 'Carpenter',    count: '900+ Workers'  },
    ]

    const jobs = [
        { icon: '⚡', title: 'Need Electrician',   sub: 'Full House Wiring',   location: 'Dhanmondi, Dhaka', price: '৳ 5,000 – 8,000',  time: '2 hours ago'  },
        { icon: '🔧', title: 'Bathroom Plumbing',  sub: 'Installation',        location: 'Uttara, Dhaka',    price: '৳ 3,000 – 5,000',  time: '5 hours ago'  },
        { icon: '🖌️', title: 'Wall Painting',      sub: '3 Bedroom Flat',      location: 'Mirpur, Dhaka',    price: '৳ 6,000 – 10,000', time: '1 day ago'    },
        { icon: '🧱', title: 'Tiles Work',         sub: 'Floor Tiles Fitting', location: 'Gulshan, Dhaka',   price: '৳ 4,000 – 7,000',  time: '2 days ago'   },
    ]

    const steps = [
        { num: '1', color: '#0d6efd', icon: '📋', title: 'Post or Browse',  desc: 'Post a job or browse available jobs.'     },
        { num: '2', color: '#198754', icon: '🤝', title: 'Connect',         desc: 'Connect with the right worker or client.' },
        { num: '3', color: '#6f42c1', icon: '✅', title: 'Get It Done',     desc: 'Get the job done and leave a review.'     },
    ]

    const reasons = [
        { icon: '🛡️', title: 'Verified Workers',  desc: 'All workers are verified and background checked.'        },
        { icon: '⭐', title: 'Top Rated',          desc: 'Find highly rated workers for your important jobs.'      },
        { icon: '🔒', title: 'Safe & Secure',      desc: 'Your data and payments are always secure.'               },
        { icon: '🎧', title: '24/7 Support',       desc: 'We are here to help you anytime, anywhere.'              },
    ]

    return (
        <div style={{ fontFamily: 'sans-serif' }}>

            {/* ── HERO ── */}
            <section style={{ backgroundColor: '#f8f9ff', padding: '60px 0' }}>
                <div className="container">
                    <div className="row align-items-center">

                        {/* Left */}
                        <div className="col-lg-6 mb-4 mb-lg-0">
                            <h1 className="fw-bold" style={{ fontSize: '2.6rem', lineHeight: '1.2' }}>
                                Hire Skilled Workers<br />
                                or Find Work <span style={{ color: '#0d6efd' }}>Near You</span>
                            </h1>
                            <p className="text-muted mt-3 mb-4">
                                MistriLagbe connects you with trusted workers, contractors and customers.
                                Get your job done faster and easier.
                            </p>

                            {/* Search bar */}
                            <div className="d-flex gap-2 mb-4 flex-wrap">
                                <input
                                    className="form-control"
                                    style={{ maxWidth: '200px' }}
                                    placeholder="What service do you need?"
                                    readOnly
                                />
                                <input
                                    className="form-control"
                                    style={{ maxWidth: '160px' }}
                                    placeholder="📍 Your Location"
                                    readOnly
                                />
                                <button className="btn btn-primary px-4">Search</button>
                            </div>

                            {/* CTA buttons */}
                            <div className="d-flex gap-3 flex-wrap">
                                <button
                                    className="btn btn-primary d-flex align-items-center gap-2 px-4 py-2"
                                    onClick={() => navigate('/register')}>
                                    <span style={{ fontSize: '1.2rem' }}>👤</span>
                                    <div className="text-start">
                                        <div className="fw-bold">Hire a Worker</div>
                                        <div style={{ fontSize: '0.75rem' }}>Post a job</div>
                                    </div>
                                </button>
                                <button
                                    className="btn btn-success d-flex align-items-center gap-2 px-4 py-2"
                                    onClick={() => navigate('/register')}>
                                    <span style={{ fontSize: '1.2rem' }}>💼</span>
                                    <div className="text-start">
                                        <div className="fw-bold">Find Jobs</div>
                                        <div style={{ fontSize: '0.75rem' }}>Browse jobs</div>
                                    </div>
                                </button>
                                <button
                                    className="btn d-flex align-items-center gap-2 px-4 py-2"
                                    style={{ backgroundColor: '#6f42c1', color: '#fff' }}
                                    onClick={() => navigate('/register')}>
                                    <span style={{ fontSize: '1.2rem' }}>👷</span>
                                    <div className="text-start">
                                        <div className="fw-bold">Join as Contractor</div>
                                        <div style={{ fontSize: '0.75rem' }}>Manage projects</div>
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Right — stats + illustration */}
                        <div className="col-lg-6 d-flex justify-content-center">
                            {/* Wrapper — image + floating badges */}
                            <div style={{ position: 'relative', width: '100%', maxWidth: '420px' }}>

                                <img
                                    src="/home.jpg"
                                    alt="Skilled workers"
                                    style={{
                                        width: '100%', height: '360px',
                                        objectFit: 'cover', objectPosition: 'top',
                                        borderRadius: '16px',
                                        boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
                                    }}
                                />

                                {/* Top-left: Jobs Completed */}
                                <div style={{
                                    position: 'absolute', top: '16px', left: '-16px',
                                    backgroundColor: '#fff', borderRadius: '12px',
                                    boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                                    padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '8px'
                                }}>
                                    <div style={{ width: '32px', height: '32px', backgroundColor: '#e8f0fe', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>🏠</div>
                                    <div>
                                        <div className="fw-bold" style={{ fontSize: '0.9rem', color: '#0d6efd' }}>10K+</div>
                                        <div style={{ fontSize: '0.72rem', color: '#888' }}>Jobs Completed</div>
                                    </div>
                                </div>

                                {/* Top-right: Happy Clients */}
                                <div style={{
                                    position: 'absolute', top: '16px', right: '-16px',
                                    backgroundColor: '#fff', borderRadius: '12px',
                                    boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                                    padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '8px'
                                }}>
                                    <div style={{ fontSize: '1.2rem' }}>⭐</div>
                                    <div>
                                        <div className="fw-bold" style={{ fontSize: '0.9rem', color: '#ffc107' }}>5K+</div>
                                        <div style={{ fontSize: '0.72rem', color: '#888' }}>Happy Clients</div>
                                    </div>
                                </div>

                                {/* Bottom-right: Client Rating */}
                                <div style={{
                                    position: 'absolute', bottom: '16px', right: '-16px',
                                    backgroundColor: '#fff', borderRadius: '12px',
                                    boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                                    padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '8px'
                                }}>
                                    <div style={{ fontSize: '1.2rem' }}>🏅</div>
                                    <div>
                                        <div className="fw-bold" style={{ fontSize: '0.9rem', color: '#198754' }}>4.8</div>
                                        <div style={{ fontSize: '0.72rem', color: '#888' }}>Client Rating</div>
                                    </div>
                                </div>

                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* ── POPULAR SERVICES ── */}
            <section className="py-5">
                <div className="container">
                    <h2 className="text-center fw-bold mb-4">Popular Services</h2>
                    <div className="row g-3">
                        {services.map(s => (
                            <div className="col-6 col-md-4 col-lg-2" key={s.name}>
                                <div
                                    className="card text-center p-3 h-100 border"
                                    style={{ cursor: 'pointer', borderRadius: '12px' }}
                                    onClick={() => navigate('/register')}>
                                    <div style={{ fontSize: '2rem' }}>{s.icon}</div>
                                    <div className="fw-semibold mt-2">{s.name}</div>
                                    <div className="text-muted small">{s.count}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── HOW IT WORKS ── */}
            <section className="py-5" style={{ backgroundColor: '#f8f9ff' }}>
                <div className="container">
                    <h2 className="text-center fw-bold mb-5">How MistriLagbe Works</h2>
                    <div className="row justify-content-center g-4">
                        {steps.map(step => (
                            <div className="col-12 col-md-3 text-center" key={step.title}>
                                <div
                                    className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                                    style={{ width: '80px', height: '80px', backgroundColor: step.color, fontSize: '2rem' }}>
                                    {step.icon}
                                </div>
                                <div className="fw-bold mb-1">
                                    <span className="badge rounded-pill me-1" style={{ backgroundColor: step.color }}>
                                        {step.num}
                                    </span>
                                    {step.title}
                                </div>
                                <div className="text-muted small">{step.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── FEATURED JOBS ── */}
            <section className="py-5">
                <div className="container">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2 className="fw-bold mb-0">Featured Jobs</h2>
                        <button className="btn btn-link text-decoration-none" onClick={() => navigate('/login')}>
                            View all jobs →
                        </button>
                    </div>
                    <div className="row g-3">
                        {jobs.map(job => (
                            <div className="col-12 col-md-6 col-lg-3" key={job.title}>
                                <div className="card h-100 p-3 border shadow-sm" style={{ borderRadius: '12px' }}>
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                        <div
                                            className="rounded-2 d-flex align-items-center justify-content-center"
                                            style={{ width: '40px', height: '40px', backgroundColor: '#e8f0fe', fontSize: '1.2rem' }}>
                                            {job.icon}
                                        </div>
                                        <div>
                                            <div className="fw-bold" style={{ fontSize: '0.95rem' }}>{job.title}</div>
                                            <div className="text-muted small">{job.sub}</div>
                                        </div>
                                    </div>
                                    <div className="text-muted small mb-1">📍 {job.location}</div>
                                    <div className="fw-bold mb-1" style={{ color: '#0d6efd' }}>{job.price}</div>
                                    <div className="d-flex justify-content-between align-items-center mt-2">
                                        <span className="text-muted small">{job.time}</span>
                                        <button className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>
                                            Apply Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── WHY CHOOSE ── */}
            <section className="py-5" style={{ backgroundColor: '#f8f9ff' }}>
                <div className="container">
                    <h2 className="text-center fw-bold mb-5">Why Choose MistriLagbe?</h2>
                    <div className="row g-4">
                        {reasons.map(r => (
                            <div className="col-12 col-md-6 col-lg-3 text-center" key={r.title}>
                                <div style={{ fontSize: '2.5rem' }}>{r.icon}</div>
                                <h5 className="fw-bold mt-2">{r.title}</h5>
                                <p className="text-muted small">{r.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA BANNER ── */}
            <section className="py-5">
                <div className="container">
                    <div style={{
                        backgroundColor: '#1a56db', borderRadius: '20px',
                        overflow: 'hidden', display: 'flex', alignItems: 'center',
                        minHeight: '200px', position: 'relative', padding: '0 40px'
                    }}>
                        {/* Worker image */}
                        <img
                            src="/home.jpg"
                            alt="Worker"
                            style={{
                                height: '220px', width: '180px',
                                objectFit: 'cover', objectPosition: 'top center',
                                flexShrink: 0, marginLeft: '-40px',
                                alignSelf: 'flex-end'
                            }}
                        />

                        {/* Text */}
                        <div style={{ flex: 1, padding: '0 32px', color: '#fff' }}>
                            <h2 className="fw-bold mb-2" style={{ fontSize: '1.8rem' }}>
                                Ready to get started?
                            </h2>
                            <p style={{ opacity: 0.85, fontSize: '0.95rem', marginBottom: 0 }}>
                                Join MistriLagbe today and experience the easiest way to hire or find work.
                            </p>
                        </div>

                        {/* Buttons */}
                        <div className="d-flex gap-3 flex-shrink-0">
                            <button
                                className="btn fw-bold px-4 py-2"
                                style={{ backgroundColor: '#fff', color: '#1a56db', borderRadius: '10px', border: 'none', fontSize: '0.95rem' }}
                                onClick={() => navigate('/register')}>
                                Hire a Worker
                            </button>
                            <button
                                className="btn fw-bold px-4 py-2"
                                style={{ backgroundColor: 'transparent', color: '#fff', borderRadius: '10px', border: '2px solid #fff', fontSize: '0.95rem' }}
                                onClick={() => navigate('/register')}>
                                Find Jobs
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── FOOTER ── */}
            <footer style={{ backgroundColor: '#fff', borderTop: '1px solid #e8e8e8', padding: '24px 0' }}>
                <div className="container d-flex align-items-center justify-content-between flex-wrap gap-3">

                    {/* Logo */}
                    <div className="d-flex align-items-center gap-2">
                        <div style={{
                            width: '34px', height: '34px', backgroundColor: '#0d6efd',
                            borderRadius: '8px', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', color: '#fff', fontWeight: '800', fontSize: '1rem'
                        }}>M</div>
                        <span style={{ fontWeight: '700', fontSize: '1rem', color: '#222' }}>MistriLagbe</span>
                    </div>

                    {/* Links */}
                    <div className="d-flex gap-4 flex-wrap">
                        {['About Us', 'Contact Us', 'Terms & Conditions', 'Privacy Policy'].map(link => (
                            <a key={link} href="/about"
                                style={{ color: '#555', textDecoration: 'none', fontSize: '0.88rem', fontWeight: '500' }}>
                                {link}
                            </a>
                        ))}
                    </div>

                    {/* Social icons */}
                    <div className="d-flex gap-2">
                        {[
                            { icon: 'f',  bg: '#3b5998' },
                            { icon: '𝕏', bg: '#1da1f2' },
                            { icon: 'in', bg: '#0077b5' },
                            { icon: '📷', bg: '#e1306c' },
                        ].map((s, i) => (
                            <div key={i} style={{
                                width: '36px', height: '36px', borderRadius: '50%',
                                backgroundColor: '#f0f0f0', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.8rem', fontWeight: '700', color: '#444',
                                cursor: 'pointer'
                            }}>{s.icon}</div>
                        ))}
                    </div>

                </div>
            </footer>

        </div>
    )
}

export default Home;
