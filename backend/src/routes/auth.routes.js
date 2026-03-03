// src/routes/auth.routes.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDB } = require('../db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'college_event_secret_key_2024';

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (!email || !password || !role) {
            return res.status(400).json({ message: 'Email, password and role are required.' });
        }

        const db = getDB();
        const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim() && u.role === role);

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials. User not found.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials. Wrong password.' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, name: user.name },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                mobile: user.mobile
            }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Server error during login.' });
    }
});

// POST /api/auth/register (student self-registration)
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, mobile } = req.body;

        if (!name || !email || !password || !mobile) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        const db = getDB();
        const existing = db.users.find(u => u.email === email);
        if (existing) {
            return res.status(409).json({ message: 'Email already registered.' });
        }

        const hashed = await bcrypt.hash(password, 10);
        const { v4: uuidv4 } = require('uuid');
        const { role } = req.body;
        const newUser = {
            id: uuidv4(),
            name,
            email,
            password: hashed,
            role: role === 'admin' ? 'admin' : 'student',
            mobile,
            createdAt: new Date().toISOString()
        };

        db.users.push(newUser);
        require('../db').saveDB();

        const token = jwt.sign(
            { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            message: 'Registration successful',
            token,
            user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, mobile: newUser.mobile }
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Server error during registration.' });
    }
});

module.exports = router;
