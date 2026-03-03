// src/routes/ratings.routes.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDB, saveDB } = require('../db');

const router = express.Router();

// POST /api/ratings - submit a rating (only for completed events, only registered students)
router.post('/', async (req, res) => {
    try {
        const { eventId, email, eventRating, infrastructureRating, feedback } = req.body;

        if (!eventId || !email || !eventRating || !infrastructureRating) {
            return res.status(400).json({ message: 'Event ID, email, event rating and infrastructure rating are required.' });
        }

        if (eventRating < 1 || eventRating > 5 || infrastructureRating < 1 || infrastructureRating > 5) {
            return res.status(400).json({ message: 'Ratings must be between 1 and 5.' });
        }

        const db = getDB();

        // Find the event
        const event = db.events.find(e => e.id === eventId);
        if (!event) return res.status(404).json({ message: 'Event not found.' });

        // Check that event is completed and rating is open
        if (event.status !== 'completed' && !event.ratingOpen) {
            return res.status(400).json({ message: 'Ratings can only be given after the event is completed.' });
        }

        // Check that the student was registered for this event
        const registration = db.registrations.find(
            r => r.eventId === eventId && r.email === email
        );
        if (!registration) {
            return res.status(403).json({ message: 'You must be registered for this event to rate it.' });
        }

        // Check if already rated
        const alreadyRated = db.ratings.find(
            r => r.eventId === eventId && r.email === email
        );
        if (alreadyRated) {
            return res.status(409).json({ message: 'You have already submitted a rating for this event.' });
        }

        const rating = {
            id: uuidv4(),
            eventId,
            email,
            name: registration.name,
            eventRating: parseInt(eventRating),
            infrastructureRating: parseInt(infrastructureRating),
            feedback: feedback || '',
            submittedAt: new Date().toISOString()
        };

        db.ratings.push(rating);
        saveDB();

        console.log(`⭐ Rating submitted: ${registration.name} rated "${event.title}" - Event: ${eventRating}/5, Infra: ${infrastructureRating}/5`);

        res.status(201).json({ message: 'Thank you for your rating!', rating });
    } catch (err) {
        console.error('Rating submit error:', err);
        res.status(500).json({ message: 'Server error submitting rating.' });
    }
});

// GET /api/ratings/:eventId - get all ratings for an event
router.get('/:eventId', (req, res) => {
    try {
        const db = getDB();
        const ratings = db.ratings.filter(r => r.eventId === req.params.eventId);

        if (ratings.length === 0) {
            return res.json({ ratings: [], averageEventRating: 0, averageInfraRating: 0, count: 0 });
        }

        const avgEvent = ratings.reduce((sum, r) => sum + r.eventRating, 0) / ratings.length;
        const avgInfra = ratings.reduce((sum, r) => sum + r.infrastructureRating, 0) / ratings.length;

        res.json({
            ratings,
            averageEventRating: Math.round(avgEvent * 10) / 10,
            averageInfraRating: Math.round(avgInfra * 10) / 10,
            count: ratings.length
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error fetching ratings.' });
    }
});

// GET /api/ratings/check/:eventId?email=xxx - check if user already rated
router.get('/check/:eventId', (req, res) => {
    try {
        const { email } = req.query;
        if (!email) return res.status(400).json({ message: 'Email required.' });

        const db = getDB();
        const existing = db.ratings.find(r => r.eventId === req.params.eventId && r.email === email);
        res.json({ hasRated: !!existing, rating: existing || null });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

module.exports = router;
