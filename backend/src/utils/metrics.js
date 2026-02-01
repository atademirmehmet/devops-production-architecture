const client = require('prom-client');

// Create a Registry
const register = new client.Registry();

// Add default metrics (CPU, memory, etc.)
client.collectDefaultMetrics({ register });

// Custom metrics
const httpRequestDurationMicroseconds = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

const httpRequestsTotal = new client.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status_code']
});

const activeConnections = new client.Gauge({
    name: 'http_active_connections',
    help: 'Number of active HTTP connections'
});

// Register custom metrics
register.registerMetric(httpRequestDurationMicroseconds);
register.registerMetric(httpRequestsTotal);
register.registerMetric(activeConnections);

// Initialize metrics
const initMetrics = () => {
    // Set default labels
    register.setDefaultLabels({
        app: 'blog-backend'
    });
};

// Middleware to track HTTP metrics
const metricsMiddleware = (req, res, next) => {
    // Skip metrics endpoint to avoid recursion
    if (req.path === '/api/metrics') {
        return next();
    }

    activeConnections.inc();
    const start = process.hrtime();

    res.on('finish', () => {
        const duration = process.hrtime(start);
        const durationSeconds = duration[0] + duration[1] / 1e9;

        const route = req.route ? req.route.path : req.path;
        const labels = {
            method: req.method,
            route: route,
            status_code: res.statusCode
        };

        httpRequestDurationMicroseconds.observe(labels, durationSeconds);
        httpRequestsTotal.inc(labels);
        activeConnections.dec();
    });

    next();
};

module.exports = {
    register,
    initMetrics,
    metricsMiddleware,
    httpRequestDurationMicroseconds,
    httpRequestsTotal,
    activeConnections
};
