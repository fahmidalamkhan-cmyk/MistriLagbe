function About() {
    const values = [
        { icon: '🛡️', title: 'Trust & Safety',      desc: 'We ensure verified profiles and safe connections for everyone.'              },
        { icon: '⭐', title: 'Quality Work',          desc: 'We connect you with skilled professionals for the best results.'             },
        { icon: '🤝', title: 'Fair Opportunities',   desc: 'We believe in equal opportunities for workers and clients.'                  },
        { icon: '👑', title: 'Customer First',        desc: 'Your satisfaction is our top priority in every step.'                       },
    ]

    const stats = [
        { icon: '👥', color: '#0d6efd', bg: '#e8f0fe', value: '50K+', label: 'Happy Users'        },
        { icon: '💼', color: '#198754', bg: '#e6f4ea', value: '20K+', label: 'Jobs Completed'     },
        { icon: '👷', color: '#fd7e14', bg: '#fff3e0', value: '15K+', label: 'Skilled Workers'    },
        { icon: '🏗️', color: '#6f42c1', bg: '#f3e8fd', value: '5K+',  label: 'Trusted Contractors'},
    ]

    return (
        <div style={{ fontFamily: 'sans-serif', backgroundColor: '#fff' }}>

            {/* ── ABOUT US HERO ── */}
            <section style={{ padding: '70px 0', backgroundColor: '#fff' }}>
                <div className="container">
                    <div className="row align-items-center g-5">

                        {/* Left */}
                        <div className="col-lg-6">
                            <span style={{
                                display: 'inline-block', backgroundColor: '#e8f0fe',
                                color: '#0d6efd', fontSize: '0.75rem', fontWeight: '600',
                                padding: '4px 12px', borderRadius: '20px', marginBottom: '20px',
                                letterSpacing: '0.5px'
                            }}>ABOUT US</span>

                            <h1 className="fw-bold mb-2" style={{ fontSize: '2.4rem', lineHeight: 1.2 }}>
                                Building Connections,
                            </h1>
                            <h1 className="fw-bold mb-3" style={{ fontSize: '2.4rem', lineHeight: 1.2, color: '#0d6efd' }}>
                                Building Better Lives.
                            </h1>

                            {/* Blue underline accent */}
                            <div style={{ width: '48px', height: '4px', backgroundColor: '#0d6efd', borderRadius: '2px', marginBottom: '24px' }} />

                            <p className="text-muted mb-4" style={{ fontSize: '1rem', lineHeight: 1.7, maxWidth: '480px' }}>
                                MistriLagbe is Bangladesh's trusted platform that connects
                                people with skilled workers and contractors. We make hiring
                                easy, work accessible, and opportunities endless.
                            </p>

                            <button
                                className="btn btn-primary px-4 py-2 d-flex align-items-center gap-2"
                                style={{ borderRadius: '8px', fontWeight: '600' }}>
                                <span>🎯</span> Our Mission
                            </button>
                        </div>

                        {/* Right — workers photo */}
                        <div className="col-lg-6">
                            <img
                                src="/workers.jpg"
                                alt="Skilled workers"
                                style={{
                                    width: '100%', height: '360px',
                                    objectFit: 'cover', objectPosition: 'top',
                                    borderRadius: '16px',
                                    boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
                                }}
                            />
                        </div>

                    </div>
                </div>
            </section>

            {/* ── OUR VALUES ── */}
            <section style={{ padding: '60px 0', backgroundColor: '#f5f7ff' }}>
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="fw-bold">Our Values</h2>
                        <div style={{ width: '48px', height: '4px', backgroundColor: '#0d6efd', borderRadius: '2px', margin: '12px auto 0' }} />
                    </div>

                    <div className="row g-4">
                        {values.map(v => (
                            <div className="col-12 col-md-6 col-lg-3" key={v.title}>
                                <div className="bg-white rounded-3 p-4 h-100 shadow-sm d-flex align-items-start gap-3">
                                    <div style={{
                                        width: '48px', height: '48px', borderRadius: '12px',
                                        backgroundColor: '#e8f0fe', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center',
                                        fontSize: '1.4rem', flexShrink: 0
                                    }}>{v.icon}</div>
                                    <div>
                                        <div className="fw-bold mb-1" style={{ fontSize: '0.95rem' }}>{v.title}</div>
                                        <div className="text-muted" style={{ fontSize: '0.82rem', lineHeight: 1.6 }}>{v.desc}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── OUR STORY + STATS ── */}
            <section style={{ padding: '70px 0', backgroundColor: '#fff' }}>
                <div className="container">
                    <div className="row align-items-center g-5">

                        {/* Left — story text */}
                        <div className="col-lg-5">
                            <span style={{
                                display: 'inline-block', backgroundColor: '#e8f0fe',
                                color: '#0d6efd', fontSize: '0.75rem', fontWeight: '600',
                                padding: '4px 12px', borderRadius: '20px', marginBottom: '16px',
                                letterSpacing: '0.5px'
                            }}>OUR STORY</span>

                            <h2 className="fw-bold mb-3">Our Story</h2>

                            <p className="text-muted" style={{ fontSize: '0.95rem', lineHeight: 1.8 }}>
                                MistriLagbe was founded with a simple idea — making it easy for people to
                                find reliable workers and for skilled professionals to find the right work.
                                From a small beginning, we are now a growing community across
                                Bangladesh, working every day to create a better tomorrow.
                            </p>
                        </div>

                        {/* Right — stats */}
                        <div className="col-lg-7">
                            <div className="row g-4">
                                {stats.map(s => (
                                    <div className="col-6" key={s.label}>
                                        <div className="text-center p-4 rounded-3" style={{ backgroundColor: '#f8f9ff' }}>
                                            <div style={{
                                                width: '60px', height: '60px', borderRadius: '50%',
                                                backgroundColor: s.bg, display: 'flex',
                                                alignItems: 'center', justifyContent: 'center',
                                                fontSize: '1.6rem', margin: '0 auto 12px'
                                            }}>{s.icon}</div>
                                            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: s.color }}>
                                                {s.value}
                                            </div>
                                            <div className="text-muted" style={{ fontSize: '0.85rem', fontWeight: '500' }}>
                                                {s.label}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </section>

        </div>
    )
}

export default About;
