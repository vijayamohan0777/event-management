import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { submitRating } from '../../services/api';

export default function RatingModal({ event, onClose, onSuccess }) {
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        eventRating: 0,
        infrastructureRating: 0,
        feedback: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleStarClick = (type, value) => {
        setFormData({ ...formData, [type]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.eventRating === 0 || formData.infrastructureRating === 0) {
            setError('Please provide a star rating for both Event and Infrastructure.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await submitRating(
                event.id,
                user.email,
                formData.eventRating,
                formData.infrastructureRating,
                formData.feedback
            );
            onSuccess(); // Close and refresh
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit rating.');
        } finally {
            setLoading(false);
        }
    };

    const renderStars = (type, currentValue) => {
        return (
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '2rem', cursor: 'pointer' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <span
                        key={star}
                        onClick={() => handleStarClick(type, star)}
                        style={{
                            color: star <= currentValue ? '#fbbf24' : 'var(--border)',
                            transition: 'color 0.2s',
                            userSelect: 'none'
                        }}
                    >
                        ★
                    </span>
                ))}
            </div>
        );
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content fade-in" style={{ maxWidth: '500px' }}>
                <button className="modal-close" onClick={onClose}>&times;</button>
                <h2 style={{ marginBottom: '0.5rem' }}>Rate Event Experience</h2>
                <p className="text-muted" style={{ marginBottom: '2rem' }}>{event?.title} • {event?.collegeName}</p>

                {error && <div className="error-alert">{error}</div>}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label style={{ fontSize: '1.1rem', color: 'white' }}>How was the Event Overall?</label>
                        {renderStars('eventRating', formData.eventRating)}
                    </div>

                    <div className="form-group">
                        <label style={{ fontSize: '1.1rem', color: 'white' }}>How was the College Infrastructure/Venue?</label>
                        {renderStars('infrastructureRating', formData.infrastructureRating)}
                    </div>

                    <div className="form-group">
                        <label>Additional Feedback (Optional)</label>
                        <textarea
                            className="form-control"
                            rows="4"
                            value={formData.feedback}
                            onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
                            placeholder="What did you like? What could be improved?"
                        ></textarea>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                        <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit Rating'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
