const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');
const logger = require('../config/logger');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// List of blocked/fake email domains
const blockedEmailDomains = new Set([
    'example.com', 'example.org', 'example.net',
    'test.com', 'test.org', 'test.net',
    'fake.com', 'fake.org', 'fake.net',
    'temp.com', 'temporary.com',
    'mailinator.com', 'guerrillamail.com', 'throwaway.com',
    'tempmail.com', 'fakeinbox.com', 'trashmail.com',
    'yopmail.com', '10minutemail.com', 'discard.email'
]);

// Validate email format and domain
const validateEmail = (email) => {
    // Check for spaces
    if (/\s/.test(email)) {
        return { valid: false, error: 'E-posta adresi boşluk içeremez' };
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { valid: false, error: 'Geçerli bir e-posta adresi girin' };
    }

    // Extract domain from email
    const domain = email.split('@')[1]?.toLowerCase();
    if (!domain) {
        return { valid: false, error: 'Geçerli bir e-posta adresi girin' };
    }

    // Check against blocked domains
    if (blockedEmailDomains.has(domain)) {
        return { valid: false, error: 'Bu e-posta domain\'i kabul edilmiyor. Gerçek bir e-posta adresi kullanın' };
    }

    return { valid: true };
};

// Register
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validation
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'Username, email, and password are required' });
        }

        // Validate email
        const emailValidation = validateEmail(email.trim());
        if (!emailValidation.valid) {
            return res.status(400).json({ error: emailValidation.error });
        }

        // Check for spaces in username
        if (/\s/.test(username)) {
            return res.status(400).json({ error: 'Kullanıcı adı boşluk içeremez' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        // Check if user exists
        const existingUser = await User.findOne({
            where: {
                [require('sequelize').Op.or]: [{ email }, { username }]
            }
        });

        if (existingUser) {
            return res.status(400).json({ error: 'User with this email or username already exists' });
        }

        // Create user
        const user = await User.create({ username, email, password });
        const token = generateToken(user.id);

        logger.info('User registered', { userId: user.id, username: user.username });

        res.status(201).json({
            message: 'User registered successfully',
            user: user.toJSON(),
            token
        });
    } catch (error) {
        logger.error('Registration error', { error: error.message });
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = generateToken(user.id);

        logger.info('User logged in', { userId: user.id, username: user.username });

        res.json({
            message: 'Login successful',
            user: user.toJSON(),
            token
        });
    } catch (error) {
        logger.error('Login error', { error: error.message });
        res.status(500).json({ error: 'Login failed' });
    }
});

// Get current user
router.get('/me', authMiddleware, async (req, res) => {
    try {
        res.json({ user: req.user.toJSON() });
    } catch (error) {
        logger.error('Get user error', { error: error.message });
        res.status(500).json({ error: 'Failed to get user' });
    }
});

// Update profile
router.put('/profile', authMiddleware, async (req, res) => {
    try {
        const { username, bio, avatar } = req.body;
        const updates = {};

        if (username) updates.username = username;
        if (bio !== undefined) updates.bio = bio;
        if (avatar !== undefined) updates.avatar = avatar;

        await req.user.update(updates);

        logger.info('Profile updated', { userId: req.user.id });

        res.json({
            message: 'Profile updated successfully',
            user: req.user.toJSON()
        });
    } catch (error) {
        logger.error('Profile update error', { error: error.message });
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

module.exports = router;
