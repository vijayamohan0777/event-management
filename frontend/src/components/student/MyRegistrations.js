import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getMyRegistrations, checkUserRating } from '../../services/api';
import './MyRegistrations.css';
import RatingModal from './RatingModal';

export default function MyRegistrations() {
    const { user } = useAuth();
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [ratingModalOpen, setRatingModalOpen] = useState(false);
    const [activeEventToRate, setActiveEventToRate] = useState(null);
    const [ratedEvents, setRatedEvents] = useState({});

    const fetchRegistrations = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getMyRegistrations(user.email);
            setRegistrations(data);

            // Check which completed events have already been rated
            const ratedStatus = {};
            for (const reg of data) {
                if (reg.event && reg.event.status === 'completed') {
                    try {
                        const res = await checkUserRating(reg.eventId, user.email);
                        ratedStatus[reg.eventId] = res.hasRated;
                    } catch (err) {
                        console.error("Checking rating status failed", err);
                    }
                }
            }
            setRatedEvents(ratedStatus);

        } catch (err) {
            console.error(err);
            alert('Failed to load your registrations.');
        } finally {
            setLoading(false);
        }
    }, [user.email]);

    useEffect(() => {
        if (user?.email) fetchRegistrations();
    }, [user?.email, fetchRegistrations]);

    const openRatingModal = (event) => {
        setActiveEventToRate(event);
        setRatingModalOpen(true);
    };

    const handleRatingSuccess = () => {
        setRatingModalOpen(false);
        fetchRegistrations(); // Refresh to update "already rated" status
    };

    return (
        <div className="container fade-in" style={{ maxWidth: '900px' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h2>My Registrations</h2>
                <p className="text-muted">Manage your registered events and submit your feedback.</p>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading your events...</div>
            ) : registrations.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', background: 'var(--bg-card)', borderRadius: '12px' }}>
                    <p style={{ color: 'var(--text-muted)' }}>You haven't registered for any events yet.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {registrations.map((reg) => {
                        const evt = reg.event;
                        if (!evt) return null; // Defensive check
                        const isCompleted = evt.status === 'completed';
                        const hasRated = ratedEvents[evt.id];

                        return (
                            <div key={reg.id} className="registration-card glass-pane">
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ margin: 0 }}>{evt.title}</h3>
                                        <span className={`badge ${isCompleted ? 'badge-completed' : 'badge-technical'}`}>
                                            {isCompleted ? 'Completed' : 'Upcoming'}
                                        </span>
                                    </div>
                                    <p className="text-muted" style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>
                                        🏫 {evt.collegeName} • 📍 {evt.venue}
                                    </p>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(15,23,42,0.5)', padding: '1rem', borderRadius: '8px' }}>
                                        <div>
                                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Event Date & Time</p>
                                            <p><strong>{evt.date}</strong> at {evt.time}</p>
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Registration ID</p>
                                            <p style={{ fontFamily: 'monospace', color: 'var(--accent)' }}>{reg.id.split('-')[0].toUpperCase()}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="registration-actions" style={{ minWidth: '200px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1rem', paddingLeft: '1.5rem', borderLeft: '1px solid var(--border)' }}>
                                    {!isCompleted ? (
                                        <div style={{ textAlign: 'center' }}>
                                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Status</p>
                                            <div className="status-indicator">
                                                <span className="dot pulse"></span> Registered
                                            </div>
                                            <p style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>Expecting alerts via Email & WhatsApp</p>
                                        </div>
                                    ) : (
                                        <div style={{ textAlign: 'center' }}>
                                            {hasRated ? (
                                                <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '0.8rem', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                                                    ⭐ Rated Successfully
                                                </div>
                                            ) : (
                                                <button className="btn btn-primary" style={{ width: '100%', padding: '0.8rem' }} onClick={() => openRatingModal(evt)}>
                                                    ⭐ Rate Event
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {ratingModalOpen && (
                <RatingModal
                    event={activeEventToRate}
                    onClose={() => setRatingModalOpen(false)}
                    onSuccess={handleRatingSuccess}
                />
            )}
        </div>
    );
}
