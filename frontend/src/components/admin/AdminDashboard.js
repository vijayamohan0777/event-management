import React, { useState, useEffect, useCallback } from 'react';
import { getEvents, deleteEvent, createEvent } from '../../services/api';
import './AdminDashboard.css';
import AddEventModal from './AddEventModal';

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState('all');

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

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) {
      try {
        await deleteEvent(id);
        fetchEvents();
      } catch (err) {
        alert('Failed to delete event.');
      }
    }
  };

  const handleAdd = async (eventData) => {
    try {
      await createEvent(eventData);
      setIsModalOpen(false);
      fetchEvents();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create event');
      throw err; // So modal can keep loading state if needed
    }
  };

  const getBadgeClass = (category) => `badge badge-${category || 'technical'}`;

  return (
    <div className="container fade-in">
      <div className="admin-header">
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Event Management</h1>
          <p className="text-muted">Manage all college and inter-college events</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          + Add New Event
        </button>
      </div>

      <div className="filter-tabs">
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All Events</button>
        <button className={filter === 'technical' ? 'active' : ''} onClick={() => setFilter('technical')}>Technical</button>
        <button className={filter === 'non-technical' ? 'active' : ''} onClick={() => setFilter('non-technical')}>Non-Technical</button>
        <button className={filter === 'other-college' ? 'active' : ''} onClick={() => setFilter('other-college')}>Other College</button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading events...</div>
      ) : events.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', background: 'var(--bg-card)', borderRadius: '12px', marginTop: '2rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No events found for this category.</p>
        </div>
      ) : (
        <div className="admin-table-container glass-pane">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Event Title</th>
                <th>Category</th>
                <th>Date & Time</th>
                <th>Venue / College</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((evt) => (
                <tr key={evt.id}>
                  <td>
                    <strong>{evt.title}</strong>
                  </td>
                  <td>
                    <span className={getBadgeClass(evt.category)}>
                      {evt.category ? evt.category.replace('-', ' ') : 'N/A'}
                    </span>
                  </td>
                  <td>
                    {evt.date} <br /><span style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>{evt.time}</span>
                  </td>
                  <td>
                    {evt.venue} <br /><span style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>{evt.collegeName}</span>
                  </td>
                  <td>
                    <span className={evt.status === 'completed' ? 'badge badge-completed' : 'badge badge-technical'}>
                      {evt.status || 'upcoming'}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleDelete(evt.id, evt.title)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <AddEventModal onClose={() => setIsModalOpen(false)} onAdd={handleAdd} />
      )}
    </div>
  );
}