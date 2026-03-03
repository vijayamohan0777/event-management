import React, { useState } from 'react';

export default function AddEventModal({ onClose, onAdd }) {
    const [formData, setFormData] = useState({
        title: '',
        category: 'technical',
        collegeName: '',
        venue: '',
        date: '',
        time: '',
        endTime: '',
        description: '',
        maxParticipants: 100
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onAdd(formData);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content fade-in">
                <button className="modal-close" onClick={onClose}>&times;</button>
                <h2 style={{ marginBottom: '1.5rem' }}>Create New Event</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Event Title</label>
                        <input type="text" name="title" className="form-control" value={formData.title} onChange={handleChange} required />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label>Category</label>
                            <select name="category" className="form-control" value={formData.category} onChange={handleChange} required>
                                <option value="technical">Technical</option>
                                <option value="non-technical">Non-Technical</option>
                                <option value="other-college">Other College Event</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Max Participants</label>
                            <input type="number" name="maxParticipants" className="form-control" value={formData.maxParticipants} onChange={handleChange} required min="1" />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>College Name</label>
                        <input type="text" name="collegeName" className="form-control" value={formData.collegeName} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label>Venue / Location</label>
                        <input type="text" name="venue" className="form-control" value={formData.venue} onChange={handleChange} required />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label>Date</label>
                            <input type="date" name="date" className="form-control" value={formData.date} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Start Time</label>
                            <input type="time" name="time" className="form-control" value={formData.time} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>End Time</label>
                            <input type="time" name="endTime" className="form-control" value={formData.endTime} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea name="description" className="form-control" rows="3" value={formData.description} onChange={handleChange}></textarea>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                        <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Event'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
