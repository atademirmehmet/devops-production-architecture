# Personal Blog & Portfolio

A production-ready, containerized blog and portfolio web application with full observability stack.

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Git

### Run with Docker Compose

```bash
# Clone or navigate to the project
cd Blog-app

# Copy environment file
cp .env.example .env

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

### Access the Application

| Service | URL | Credentials |
|---------|-----|-------------|
| **Application** | http://localhost | - |
| **Grafana** | http://localhost:3001 | admin / admin |
| **Prometheus** | http://localhost:9090 | - |
| **Loki** | http://localhost:3100 | - |

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Browser   │────▶│    Nginx    │────▶│  Frontend   │
└─────────────┘     │  (Reverse   │     │  (React)    │
                    │   Proxy)    │     └─────────────┘
                    │             │
                    │   /api/*    │────▶┌─────────────┐     ┌─────────────┐
                    └─────────────┘     │   Backend   │────▶│  PostgreSQL │
                                        │  (Express)  │     └─────────────┘
                                        │             │
                                        │  /metrics   │
                                        └──────┬──────┘
                                               │
                    ┌──────────────────────────┼──────────────────────────┐
                    │                          ▼                          │
                    │  ┌─────────────┐   ┌─────────────┐   ┌───────────┐  │
                    │  │ Prometheus  │──▶│   Grafana   │◀──│   Loki    │  │
                    │  └─────────────┘   └─────────────┘   └─────┬─────┘  │
                    │        Observability Stack                 │        │
                    │                                    ┌───────┴─────┐  │
                    │                                    │  Promtail   │  │
                    │                                    └─────────────┘  │
                    └─────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
Blog-app/
├── docker-compose.yml          # Service orchestration
├── .env.example                # Environment variables template
├── backend/                    # Node.js/Express API
│   ├── Dockerfile
│   └── src/
│       ├── index.js            # Entry point
│       ├── config/             # Database & logger config
│       ├── middleware/         # JWT authentication
│       ├── models/             # Sequelize models
│       ├── routes/             # API routes
│       └── utils/              # Prometheus metrics
├── frontend/                   # React/Vite + Tailwind CSS
│   ├── Dockerfile
│   └── src/
│       ├── components/         # Reusable components
│       ├── context/            # Auth context
│       ├── pages/              # Route pages
│       └── services/           # API service
├── nginx/
│   └── nginx.conf              # Reverse proxy config
└── observability/
    ├── prometheus/prometheus.yml
    ├── loki/loki-config.yml
    ├── promtail/promtail-config.yml
    └── grafana/provisioning/
```

## 🔑 Features

### Backend
- JWT Authentication (Register/Login)
- Blog Posts CRUD API
- Prometheus metrics endpoint (`/api/metrics`)
- Winston JSON logging
- PostgreSQL with Sequelize ORM

### Frontend
- Modern, responsive UI with Tailwind CSS
- Dark mode ready
- Pages: Home, Blog List, Blog Detail, Login, Register, Dashboard
- Protected routes for authenticated users

### Observability
- **Prometheus**: Scrapes metrics from backend
- **Grafana**: Pre-configured with Prometheus & Loki datasources
- **Loki + Promtail**: Collects and aggregates container logs

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (auth required)

### Blog Posts
- `GET /api/posts` - List all posts
- `GET /api/posts/:id` - Get single post
- `GET /api/posts/slug/:slug` - Get post by slug
- `POST /api/posts` - Create post (auth required)
- `PUT /api/posts/:id` - Update post (auth required)
- `DELETE /api/posts/:id` - Delete post (auth required)

### Metrics
- `GET /api/metrics` - Prometheus metrics

## 🛠️ Development

### Run Backend Locally
```bash
cd backend
npm install
npm run dev
```

### Run Frontend Locally
```bash
cd frontend
npm install
npm run dev
```

## 📦 Production Deployment

1. Update `.env` with secure values:
   - `JWT_SECRET`: Strong random string
   - `POSTGRES_PASSWORD`: Secure password
   - `GRAFANA_PASSWORD`: Secure admin password

2. Configure HTTPS with Let's Encrypt (update `nginx.conf`)

3. Deploy:
```bash
docker-compose up -d --build
```

## 📄 License

MIT
