import { useNavigate } from 'react-router-dom';

function WorkerCard({ worker }) {
    const navigate = useNavigate()

    return (
        <div className="card h-100 shadow-sm">
            <div className="card-body d-flex flex-column align-items-center text-center">

                {/* Profile picture */}
                {worker.profilePicture ? (
                    <img
                        src={worker.profilePicture}
                        alt="Worker"
                        style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #0d6efd', marginBottom: '10px' }}
                    />
                ) : (
                    <div style={{ fontSize: '48px', marginBottom: '8px' }}>👷</div>
                )}

                {/* Name */}
                <h5 className="card-title mb-1">{worker.user?.name || 'Worker'}</h5>
                <p className="text-muted small mb-2">{worker.user?.email}</p>

                {/* Location */}
                {worker.location && (
                    <p className="card-text mb-1 w-100 text-start">
                        <strong>Location:</strong> {worker.location}
                    </p>
                )}

                {/* Skills */}
                <p className="card-text mb-1 w-100 text-start">
                    <strong>Skills:</strong>{' '}
                    {worker.skills && worker.skills.length > 0
                        ? worker.skills.join(', ')
                        : <span className="text-muted">Not listed</span>}
                </p>

                {/* Certifications */}
                {worker.certifications?.length > 0 && (
                    <p className="card-text mb-1 w-100 text-start">
                        <strong>Certifications:</strong> {worker.certifications.join(', ')}
                    </p>
                )}

                {/* Availability */}
                <p className="card-text mb-1 w-100 text-start">
                    <strong>Availability:</strong>{' '}
                    <span className={`badge ${worker.availability === 'available' ? 'bg-success' : worker.availability === 'on_leave' ? 'bg-secondary' : 'bg-warning text-dark'}`}>
                        {worker.availability === 'available' ? 'Available' : worker.availability === 'on_leave' ? 'On Leave' : 'Busy'}
                    </span>
                </p>

                {/* Phone */}
                {worker.phone && (
                    <p className="card-text mb-1 w-100 text-start">
                        <strong>Phone:</strong> {worker.phone}
                    </p>
                )}

                <div className="mt-auto w-100 pt-3">
                    <button
                        className="btn btn-primary w-100"
                        onClick={() => navigate(`/worker-profile/${worker._id}`)}>
                        View Profile
                    </button>
                </div>
            </div>
        </div>
    )
}

export default WorkerCard;
