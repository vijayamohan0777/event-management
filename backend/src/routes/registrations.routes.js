// src/routes/registrations.routes.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDB, saveDB } = require('../db');
const { authenticateToken } = require('../auth');
const emailService = require('../services/email.service');
const whatsappService = require('../services/whatsapp.service');

const router = express.Router();

// POST /api/registrations - register for an event
router.post('/', async (req, res) => {
    try {
        const { eventId, name, mobile, email } = req.body;

        if (!eventId || !name || !mobile || !email) {
            return res.status(400).json({ message: 'Event ID, name, mobile and email are required.' });
        }

        // Validate mobile number (10 digits)
        if (!/^\d{10}$/.test(mobile)) {
            return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
        }

        // Validate email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: 'Please enter a valid email address.' });
        }

        const db = getDB();

        // Find the event
        const event = db.events.find(e => e.id === eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found.' });
        }

        if (event.status === 'completed') {
            return res.status(400).json({ message: 'This event has already been completed.' });
        }

        // Check if already registered
        const alreadyRegistered = db.registrations.find(
            r => r.eventId === eventId && r.email === email
        );
        if (alreadyRegistered) {
            return res.status(409).json({ message: 'You have already registered for this event.' });
        }

        // Check max participants
        const regCount = db.registrations.filter(r => r.eventId === eventId).length;
        if (regCount >= event.maxParticipants) {
            return res.status(400).json({ message: 'Event is full. No more registrations allowed.' });
        }

        // Create registration
        const registration = {
            id: uuidv4(),
            eventId,
            name,
            mobile,
            email,
            registeredAt: new Date().toISOString()
        };

        db.registrations.push(registration);
        saveDB();

        console.log(`📋 Registration: ${name} (${email}) → "${event.title}"`);

        // Send confirmation email (async, don't block response)
        emailService.sendRegistrationConfirmation(email, name, event).catch(err =>
            console.log(`⚠️ Email send failed (check credentials): ${err.message}`)
        );

        // Send WhatsApp notification (async)
        whatsappService.sendRegistrationConfirmation(mobile, name, event).catch(err =>
            console.log(`⚠️ WhatsApp send failed: ${err.message}`)
        );

        res.status(201).json({
            message: 'Registration successful! Confirmation sent to your email and WhatsApp.',
            registration,
            event: {
                id: event.id,
                title: event.title,
                date: event.date,
                time: event.time,
                venue: event.venue,
                collegeName: event.collegeName
            }
        });
    } catch (err) {
        console.error('Registration error:', err);
        res.status(500).json({ message: 'Server error during registration.' });
    }
});

// GET /api/registrations/my?email=xxx - get all registrations for a user
router.get('/my', (req, res) => {
    try {
        const { email } = req.query;
        if (!email) {
            return res.status(400).json({ message: 'Email query parameter is required.' });
        }

        const db = getDB();
        const userRegs = db.registrations.filter(r => r.email === email);

        // Attach event details
        const registrationsWithEvents = userRegs.map(reg => {
            const event = db.events.find(e => e.id === reg.eventId) || null;
            return { ...reg, event };
        });

        // Sort by event date ascending
        registrationsWithEvents.sort((a, b) => {
            if (!a.event || !b.event) return 0;
            return new Date(`${a.event.date}T${a.event.time}`) - new Date(`${b.event.date}T${b.event.time}`);
        });

        res.json({ registrations: registrationsWithEvents });
    } catch (err) {
        console.error('Fetch registrations error:', err);
        res.status(500).json({ message: 'Server error fetching registrations.' });
    }
});

// DELETE /api/registrations/:id - cancel registration
router.delete('/:id', async (req, res) => {
    try {
        const db = getDB();
        const idx = db.registrations.findIndex(r => r.id === req.params.id);
        if (idx === -1) return res.status(404).json({ message: 'Registration not found.' });

        db.registrations.splice(idx, 1);
        saveDB();

        res.json({ message: 'Registration cancelled.' });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

module.exports = router;
