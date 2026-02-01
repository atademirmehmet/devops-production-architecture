const express = require('express');
const { register } = require('../utils/metrics');

const router = express.Router();

// Expose Prometheus metrics
router.get('/', async (req, res) => {
    try {
        res.set('Content-Type', register.contentType);
        res.end(await register.metrics());
    } catch (error) {
        res.status(500).end(error.message);
    }
});

module.exports = router;
