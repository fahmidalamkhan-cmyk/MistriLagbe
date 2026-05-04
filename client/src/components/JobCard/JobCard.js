import React from 'react';

function JobCard({ job }) {
    return (
        <div className="card m-2" style={{ width: '18rem' }}>
            <div className="card-body">
                <h5 className="card-title">{job.title}</h5>
                <p className="card-text">
                    <strong>Location:</strong> {job.location}
                </p>
                <p className="card-text">
                    <strong>Budget:</strong> {job.budget} tk
                </p>
                <p className="card-text">
                    <strong>Duration:</strong> {job.duration}
                </p>
                <p className="card-text">
                    <strong>Status:</strong> {job.status}
                </p>
            </div>
        </div>
    );
}

export default JobCard;