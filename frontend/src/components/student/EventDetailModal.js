import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { registerForEvent } from '../../services/api';

export default function EventDetailModal({ event, onClose }) {
    const { user } = useAuth();

    // Pre-fill user data
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        mobile: user?.mobile || ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const isCompleted = event.status === 'completed';

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await registerForEvent(event.id, formData.name, formData.mobile, formData.email);
            setSuccess('Successfully registered! You will receive confirmation via email & WhatsApp. See your My Registrations page.');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content fade-in" style={{ maxWidth: '650px' }}>
                <button className="modal-close" onClick={onClose}>&times;</button>

                <h2>{event.title}</h2>
                <div style={{ margin: '1rem 0' }}>
                    <span className={`badge badge-${event.category || 'technical'}`}>{event.category ? event.category.replace('-', ' ') : 'Event'}</span>
                    {isCompleted && <span className="badge badge-completed" style={{ marginLeft: '10px' }}>Completed</span>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem', background: 'rgba(15, 23, 42, 0.4)', padding: '1.5rem', borderRadius: '12px' }}>
                    <div>
                        <p className="text-muted" style={{ fontSize: '0.85rem' }}>College & Venue</p>
                        <p><strong>{event.collegeName}</strong></p>
                        <p style={{ fontSize: '0.95rem' }}>{event.venue}</p>
                    </div>
                    <div>
                        <p className="text-muted" style={{ fontSize: '0.85rem' }}>Date & Time</p>
                        <p><strong>{event.date}</strong></p>
                        <p style={{ fontSize: '0.95rem' }}>{event.time} {event.endTime ? `to ${event.endTime}` : ''}</p>
                    </div>
                </div>

                {event.description && (
                    <div style={{ marginTop: '1.5rem' }}>
                        <h4 className="text-muted" style={{ marginBottom: '0.5rem' }}>About Event</h4>
                        <p style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>{event.description}</p>
                    </div>
                )}

                {/* Registration Form (only if not completed & not already success) */}
                {!isCompleted && !success && (
                    <form className="registration-form" onSubmit={handleSubmit}>
                        <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Registration Form</h3>

                        {error && <div className="error-alert">{error}</div>}

                        <div className="form-group">
                            <label>Full Name</label>
                            <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} required />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label>Email Address</label>
                                <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required readOnly={!!user?.email} style={{ opacity: user?.email ? 0.7 : 1 }} title="Used for registration matching" />
                            </div>
                            <div className="form-group">
                                <label>WhatsApp Number</label>
                                <input type="text" name="mobile" className="form-control" value={formData.mobile} onChange={handleChange} pattern="\d{10}" title="10 digit mobile number" required />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
                            {loading ? 'Processing...' : 'Register Now'}
                        </button>
                        <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                            Confirmation will be sent via Email and WhatsApp
                        </p>
                    </form>
                )}

                {success && (
                    <div className="form-success-alert fade-in">
                        <h3 style={{ marginBottom: '0.5rem' }}>🎉 Registration Successful!</h3>
                        <p>{success}</p>
                        <button className="btn btn-outline" style={{ marginTop: '1rem' }} onClick={onClose}>Close Window</button>
                    </div>
                )}

                {isCompleted && (
                    <div style={{ marginTop: '2rem', textAlign: 'center', padding: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '12px' }}>
                        <h3 style={{ color: '#ef4444' }}>Event Completed</h3>
                        <p style={{ color: 'var(--text-muted)' }}>This event has ended and is no longer accepting registrations.</p>
                    </div>
                )}

            </div>
        </div>
    );
}
