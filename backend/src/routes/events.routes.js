// src/routes/events.routes.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDB, saveDB } = require('../db');
const { authenticateToken, requireAdmin } = require('../auth');

const router = express.Router();

// GET /api/events - list all events (public - no auth required for browsing)
router.get('/', (req, res) => {
    try {
        const db = getDB();
        const { category, status } = req.query;

        let events = [...db.events];

        if (category && category !== 'all') {
            events = events.filter(e => e.category === category);
        }
        if (status) {
            events = events.filter(e => e.status === status);
        }

        // Sort by date ascending
        events.sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));

        res.json({ events });
    } catch (err) {
        console.error('Get events error:', err);
        res.status(500).json({ message: 'Server error fetching events.' });
    }
});

// GET /api/events/:id - get single event
router.get('/:id', (req, res) => {
    try {
        const db = getDB();
        const event = db.events.find(e => e.id === req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found.' });
        res.json({ event });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

// POST /api/events - add new event (admin only)
router.post('/', authenticateToken, requireAdmin, (req, res) => {
    try {
        const {
            title, category, collegeName, venue,
            date, time, endTime, description, maxParticipants
        } = req.body;

        if (!title || !category || !collegeName || !venue || !date || !time) {
            return res.status(400).json({ message: 'Title, category, college name, venue, date and time are required.' });
        }

        const db = getDB();

        const newEvent = {
            id: uuidv4(),
            title,
            category,       // 'technical' | 'non-technical' | 'other-college'
            collegeName,
            venue,
            date,
            time,
            endTime: endTime || '',
            description: description || '',
            maxParticipants: maxParticipants ? parseInt(maxParticipants) : 100,
            status: 'upcoming',
            alertSent1Day: false,
            alertSent3Hour: false,
            ratingOpen: false,
            createdAt: new Date().toISOString(),
            createdBy: req.user.email
        };

        db.events.push(newEvent);
        saveDB();

        console.log(`✅ Event created: "${newEvent.title}" by ${req.user.email}`);
        res.status(201).json({ message: 'Event created successfully.', event: newEvent });
    } catch (err) {
        console.error('Create event error:', err);
        res.status(500).json({ message: 'Server error creating event.' });
    }
});

// PUT /api/events/:id - update event (admin only)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
    try {
        const db = getDB();
        const idx = db.events.findIndex(e => e.id === req.params.id);
        if (idx === -1) return res.status(404).json({ message: 'Event not found.' });

        const {
            title, category, collegeName, venue,
            date, time, endTime, description, maxParticipants
        } = req.body;

        db.events[idx] = {
            ...db.events[idx],
            ...(title && { title }),
            ...(category && { category }),
            ...(collegeName && { collegeName }),
            ...(venue && { venue }),
            ...(date && { date }),
            ...(time && { time }),
            ...(endTime !== undefined && { endTime }),
            ...(description !== undefined && { description }),
            ...(maxParticipants && { maxParticipants: parseInt(maxParticipants) }),
            updatedAt: new Date().toISOString()
        };

        saveDB();
        res.json({ message: 'Event updated.', event: db.events[idx] });
    } catch (err) {
        res.status(500).json({ message: 'Server error updating event.' });
    }
});

// DELETE /api/events/:id - delete event (admin only)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
    try {
        const db = getDB();
        const idx = db.events.findIndex(e => e.id === req.params.id);
        if (idx === -1) return res.status(404).json({ message: 'Event not found.' });

        const deletedEvent = db.events.splice(idx, 1)[0];

        // Also remove registrations for this event
        db.registrations = db.registrations.filter(r => r.eventId !== req.params.id);
        db.ratings = db.ratings.filter(r => r.eventId !== req.params.id);

        saveDB();
        console.log(`🗑️ Event deleted: "${deletedEvent.title}"`);
        res.json({ message: 'Event deleted successfully.' });
    } catch (err) {
        console.error('Delete event error:', err);
        res.status(500).json({ message: 'Server error deleting event.' });
    }
});

module.exports = router;
