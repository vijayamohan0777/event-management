import React from 'react';
import './EventStyles.css';

export default function EventCard({ event, onClick }) {
    const getBadgeClass = (category) => `card-badge badge-${category}`;

    // Formatting date nicely
    const d = new Date(`${event.date}T${event.time}`);
    const month = d.toLocaleString('default', { month: 'short' });
    const day = d.getDate();

    const isCompleted = event.status === 'completed';

    return (
        <div className={`event-card glass-pane ${isCompleted ? 'completed' : ''}`} onClick={onClick}>
            <div className="card-top">
                <div className="date-block">
                    <span className="month">{month}</span>
                    <span className="day">{day}</span>
                </div>
                <div className="title-block">
                    <h3>{event.title}</h3>
                    <span className={getBadgeClass(event.category)}>{event.category ? event.category.replace('-', ' ') : ''}</span>
                </div>
            </div>

            <div className="card-body">
                <p className="college-name">🏫 {event.collegeName}</p>
                <p className="venue">📍 {event.venue}</p>
                <p className="time">⏰ {event.time} {event.endTime ? `- ${event.endTime}` : ''}</p>
            </div>

            <div className="card-footer">
                {isCompleted ? (
                    <span className="status-text text-danger">Completed</span>
                ) : (
                    <button className="btn btn-primary" style={{ width: '100%', padding: '0.5rem' }}>View Details</button>
                )}
            </div>
        </div>
    );
}
