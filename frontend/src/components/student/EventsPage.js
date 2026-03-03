import React, { useState, useEffect, useCallback } from 'react';
import { getEvents } from '../../services/api';
import EventCard from './EventCard';
import EventDetailModal from './EventDetailModal';

export default function EventsPage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [selectedEvent, setSelectedEvent] = useState(null);

    const fetchEvents = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getEvents(filter);
            setEvents(data);
        } catch (err) {
            console.error(err);
            alert('Failed to load events.');
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    return (
        <div className="container fade-in">
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Explore Upcoming Events</h1>
                <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
                    Discover and register for technical symposiums, cultural fests, and workshops happening across various colleges.
                </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div className="filter-tabs">
                    <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
                    <button className={filter === 'technical' ? 'active' : ''} onClick={() => setFilter('technical')}>Technical</button>
                    <button className={filter === 'non-technical' ? 'active' : ''} onClick={() => setFilter('non-technical')}>Non-Technical</button>
                    <button className={filter === 'other-college' ? 'active' : ''} onClick={() => setFilter('other-college')}>Other College</button>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading amazing events...</div>
            ) : events.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem', background: 'var(--bg-card)', borderRadius: '16px', marginTop: '2rem' }}>
                    <h3>No events found 🕵️‍♂️</h3>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Try changing the category filter.</p>
                </div>
            ) : (
                <div className="grid-cards">
                    {events.map((evt) => (
                        <EventCard key={evt.id} event={evt} onClick={() => setSelectedEvent(evt)} />
                    ))}
                </div>
            )}

            {selectedEvent && (
                <EventDetailModal
                    event={selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                />
            )}
        </div>
    );
}
