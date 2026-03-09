<p align="center">
  <h1 align="center">🚀 DevOps Production Architecture</h1>
  <p align="center">
    <strong>End-to-end production-grade infrastructure for a full-stack web application</strong>
    <br />
    Featuring GitOps, Infrastructure as Code, CI/CD Automation, and Full-Stack Observability
  </p>
  <p align="center">
    <a href="#architecture-overview">Architecture</a> •
    <a href="#tech-stack">Tech Stack</a> •
    <a href="#cicd-pipeline">CI/CD</a> •
    <a href="#observability">Observability</a> •
    <a href="#getting-started">Getting Started</a>
  </p>
</p>

---

## 🎯 What This Project Solves

> **Most portfolio projects stop at `docker-compose up`.** This one goes from a single `terraform apply` to a fully automated, self-healing Kubernetes cluster with GitOps delivery, centralized observability, and alerting — mimicking how production workloads are actually shipped and operated in the industry.

This repository demonstrates a **complete DevOps lifecycle** built around a real-world blog application:

| Challenge | Solution |
|-----------|----------|
| **Manual infrastructure provisioning** | Terraform + Ansible (IaC) |
| **Inconsistent deployments** | Helm Charts + ArgoCD (GitOps) |
| **No visibility into production** | Prometheus + Grafana + Loki (Observability) |
| **Unreliable CI/CD** | GitLab CI with tag-based semantic releases |
| **Code quality blind spots** | SonarCloud static analysis in pipeline |
| **Lack of alerting** | Alertmanager → Slack notifications |

---

## 🏗️ Architecture Overview

```
                           ┌──────────────────────────────────────────────────────┐
                           │                  GCP (Google Cloud)                  │
                           │                                                      │
    ┌──────────┐           │  ┌────────────────┐         ┌────────────────┐       │
    │ Developer │──push──▶ │  │  vm-ops-manager│         │  vm-app-worker │       │
    └──────────┘           │  │  (K3s Master)   │◄───────▶│  (K3s Agent)   │       │
         │                 │  │  8 GB  │ Helm   │         │  4 GB          │       │
         │                 │  │  ArgoCD│ Tiller  │         └────────────────┘       │
         │                 │  └───────┬────────┘                                  │
    ┌────▼─────┐           │          │                                           │
    │ GitLab   │           │          ▼                                           │
    │ CI/CD    │           │  ┌──────────────────────────────────────────┐        │
    │ Pipeline │           │  │           Kubernetes (K3s)               │        │
    └──────────┘           │  │                                          │        │
                           │  │  ┌─────────┐ ┌─────────┐ ┌───────────┐  │        │
    ┌──────────┐           │  │  │ Nginx   │ │ React   │ │ Express   │  │        │
    │ SonarCloud│◄─────────│  │  │ Ingress │▶│ Frontend│ │ Backend   │  │        │
    └──────────┘           │  │  │ (TLS)   │ │         │ │ (API)     │  │        │
                           │  │  └─────────┘ └─────────┘ └─────┬─────┘  │        │
    ┌──────────┐           │  │                                 │        │        │
    │ ArgoCD   │──sync───▶ │  │  ┌───────────┐          ┌──────▼──────┐ │        │
    │ (GitOps) │           │  │  │Prometheus │◄─metrics──│ PostgreSQL │ │        │
    └──────────┘           │  │  │+ Grafana  │          └─────────────┘ │        │
                           │  │  │+ Loki     │                          │        │
    ┌──────────┐           │  │  │+ Alertmgr │──alerts──▶ Slack        │        │
    │ Slack    │◄──────────│  │  └───────────┘                          │        │
    │ Alerts   │           │  └──────────────────────────────────────────┘        │
    └──────────┘           └──────────────────────────────────────────────────────┘
```

### Request Flow

```
Client ──▶ Traefik Ingress (TLS) ──▶ Nginx Reverse Proxy ──┬──▶ React SPA (/)
                                                            └──▶ Express API (/api/*) ──▶ PostgreSQL
```

---

## 🛠️ Tech Stack

### Application Layer
| Component | Technology | Purpose |
|-----------|------------|---------|
| **Frontend** | React 18, Vite 5, Tailwind CSS | Responsive SPA with dark mode |
| **Backend** | Node.js 20, Express 4 | RESTful API with JWT authentication |
| **Database** | PostgreSQL 15 | Persistent data store with Sequelize ORM |
| **Reverse Proxy** | Nginx (Alpine) | Request routing, static asset caching, TLS termination |

### DevOps & Infrastructure
| Domain | Technology | Purpose |
|--------|------------|---------|
| **IaC** | Terraform | GCP compute provisioning (VMs, firewall rules, networking) |
| **Config Mgmt** | Ansible | K3s cluster bootstrap, ArgoCD setup, node labeling |
| **Container Runtime** | Docker | Multi-stage builds with non-root users, health checks |
| **Orchestration** | Kubernetes (K3s) | Lightweight production cluster (master + worker) |
| **Package Mgmt** | Helm 3 | Templated Kubernetes manifests with values override |
| **GitOps** | ArgoCD | Declarative, auto-sync deployments with self-healing |
| **CI/CD** | GitLab CI | 4-stage pipeline: Test → Analyze → Build → Deploy |
| **Code Quality** | SonarCloud | Static analysis, coverage tracking, quality gates |
| **TLS/SSL** | cert-manager + Let's Encrypt | Automated certificate issuance and renewal |
| **Ingress** | Traefik | K3s-native ingress controller with TLS passthrough |

### Observability Stack
| Tool | Role |
|------|------|
| **Prometheus** | Metrics collection with 5-day retention and 4 GB cap |
| **Grafana** | Dashboards with pre-configured Prometheus & Loki datasources |
| **Loki** | Log aggregation (lightweight, label-based indexing) |
| **Promtail** | Log shipping agent (Docker socket integration) |
| **Alertmanager** | Alert routing and Slack notification delivery |
| **Blackbox Exporter** | Endpoint availability probing (HTTP/TCP) |

---

## ⚙️ CI/CD Pipeline

The GitLab CI pipeline follows a **tag-based release strategy** (`v*.*.*`):

```
┌──────────┐     ┌─────────────┐     ┌───────────┐     ┌──────────────────┐
│  1.TEST  │────▶│2.SONARCLOUD │────▶│  3.BUILD  │────▶│4.UPDATE-MANIFEST │
│          │     │             │     │           │     │                  │
│• Backend │     │• Static     │     │• Docker   │     │• Bump image tag  │
│  unit    │     │  analysis   │     │  multi-   │     │  in Helm values  │
│  tests   │     │• Coverage   │     │  stage    │     │• Git push to     │
│• Frontend│     │  reports    │     │  builds   │     │  main (triggers  │
│  build   │     │• Quality    │     │• Push to  │     │  ArgoCD sync)    │
│  verify  │     │  gate       │     │  GitLab   │     │                  │
│          │     │             │     │  Registry │     │                  │
└──────────┘     └─────────────┘     └───────────┘     └──────────────────┘
                                                               │
                                                               ▼
                                                       ┌──────────────┐
                                                       │   ArgoCD     │
                                                       │   auto-sync  │
                                                       │   to K3s     │
                                                       └──────────────┘
```

**Key design decisions:**
- **Tag-based triggers**: Only semantic version tags (`v1.0.0`) trigger the full build & deploy cycle
- **Manifest update pattern**: CI updates Helm `values.yaml` → ArgoCD detects drift → auto-deploys
- **Registry**: GitLab Container Registry (private, integrated with CI authentication)

---

## 📊 Observability

### Monitoring Architecture

```
┌───────────────┐          ┌─────────────────┐         ┌───────────────┐
│   Express     │          │                 │         │   Grafana     │
│   Backend     │──/metrics──▶  Prometheus   │────────▶│   Dashboards  │
│ (prom-client) │          │   (scrape)      │         │               │
└───────────────┘          └─────────────────┘         └───────────────┘
                                                              ▲
┌───────────────┐          ┌─────────────────┐                │
│  Docker       │          │   Promtail      │──────▶  Loki  ─┘
│  Containers   │──logs───▶│   (ship)        │       (aggregate)
└───────────────┘          └─────────────────┘

┌───────────────┐          ┌─────────────────┐         ┌───────────────┐
│  HTTP         │          │   Blackbox      │         │  Alertmanager │
│  Endpoints    │◀─probe───│   Exporter      │────────▶│  → Slack      │
└───────────────┘          └─────────────────┘         └───────────────┘
```

### Alert Rules
| Alert | Condition | Severity |
|-------|-----------|----------|
| Backend Down | Target unreachable for 1 min | Critical |
| Database Down | PostgreSQL probe fails for 1 min | Critical |
| App Endpoint Down | HTTP probe fails for 2 min | Warning |
| High Error Rate | > 5% 5xx responses in 5 min | Warning |

---

## 🌐 Infrastructure as Code

### Provisioning Flow

```
Terraform                        Ansible
─────────                        ───────
1. Create GCP firewall    ──▶   3. System prep (swap off, packages)
2. Provision VMs          ──▶   4. K3s master + worker install
   • vm-ops-manager (8GB)       5. Helm installation
   • vm-app-worker  (4GB)       6. Node labeling (ops/app roles)
                                7. ArgoCD deployment
                                8. GitLab registry secrets
                                9. Application manifests
```

### Kubernetes Resources (Helm)
| Resource | Configuration |
|----------|--------------|
| **Deployments** | Backend (2 replicas), Frontend (1), Nginx (1), PostgreSQL (1) |
| **HPA** | Backend: 2→10 pods at 70% CPU · Frontend: 1→5 pods at 70% CPU |
| **Ingress** | Traefik with cert-manager TLS (Let's Encrypt) |
| **PersistentVolume** | PostgreSQL: 10 Gi · Grafana: 5 Gi · Prometheus: 4 GB capped |
| **CronJob** | Nightly PostgreSQL backup at 03:00 UTC |
| **Secrets** | Database credentials, JWT secret (Kubernetes Secrets) |
| **Health Checks** | Liveness + Readiness probes on all workloads |

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Get current user profile *(auth required)* |

### Blog Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/posts` | List all published posts |
| `GET` | `/api/posts/:id` | Retrieve a single post |
| `GET` | `/api/posts/slug/:slug` | Retrieve post by URL slug |
| `POST` | `/api/posts` | Create a new post *(auth required)* |
| `PUT` | `/api/posts/:id` | Update an existing post *(auth required)* |
| `DELETE` | `/api/posts/:id` | Delete a post *(auth required)* |

### Operational
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Liveness/readiness health check |
| `GET` | `/api/metrics` | Prometheus-formatted metrics (prom-client) |

---

## 🚀 Getting Started

### Prerequisites

- Docker & Docker Compose
- Git

### Local Development (Docker Compose)

```bash
# Clone the repository
git clone https://github.com/atademirmehmet/devops-production-architecture.git
cd devops-production-architecture

# Configure environment variables
cp .env.example .env

# Start all services (app + observability stack)
docker-compose up -d

# Tail logs
docker-compose logs -f
```

### Access Points (Local)

| Service | URL | Credentials |
|---------|-----|-------------|
| **Application** | http://localhost | — |
| **Grafana** | http://localhost:3001 | `admin` / `admin` |
| **Prometheus** | http://localhost:9090 | — |
| **Loki** | http://localhost:3100 | — |

### Production Deployment (GCP + K3s)

```bash
# 1. Provision infrastructure
cd terraform
terraform init && terraform apply

# 2. Bootstrap K3s cluster + ArgoCD
ansible-playbook -i inventory.ini playbook.yml

# 3. ArgoCD auto-syncs the Helm chart from GitLab
#    → Application is live at your configured domain
```

---

## 📁 Repository Structure

```
devops-production-architecture/
│
├── backend/                    # Node.js/Express REST API
│   ├── Dockerfile              #   Multi-stage build, non-root user
│   └── src/
│       ├── config/             #   Database & logger configuration
│       ├── middleware/         #   JWT authentication middleware
│       ├── models/             #   Sequelize ORM models
│       ├── routes/             #   Express route handlers
│       └── utils/              #   Prometheus metrics (prom-client)
│
├── frontend/                   # React 18 SPA (Vite + Tailwind CSS)
│   ├── Dockerfile              #   Build → Nginx static serve
│   └── src/
│       ├── components/         #   Reusable UI components
│       ├── context/            #   React Context (auth state)
│       ├── pages/              #   Route-level page components
│       └── services/           #   Axios API client
│
├── nginx/                      # Reverse proxy configuration
│   └── nginx.conf              #   Upstream routing rules
│
├── helm/Blog-app/              # Helm Chart (Kubernetes manifests)
│   ├── Chart.yaml              #   Chart metadata (v1.0.0)
│   ├── values.yaml             #   Configurable deployment values
│   └── templates/              #   17 K8s resource templates
│
├── terraform/                  # Infrastructure as Code
│   ├── main.tf                 #   GCP VMs + firewall rules
│   ├── playbook.yml            #   Ansible: K3s + ArgoCD bootstrap
│   └── inventory.ini           #   Ansible host inventory
│
├── argocd/                     # GitOps Manifests
│   ├── application.yaml        #   Blog app ArgoCD Application
│   ├── prometheus.yaml         #   kube-prometheus-stack via ArgoCD
│   ├── logging.yaml            #   Loki stack via ArgoCD
│   ├── blackbox.yaml           #   Blackbox exporter config
│   └── *-alert.yaml            #   Custom PrometheusRule alerts
│
├── observability/              # Local dev observability configs
│   ├── prometheus/             #   Scrape configuration
│   ├── grafana/                #   Datasource provisioning
│   ├── loki/                   #   Log aggregation config
│   └── promtail/               #   Log shipping config
│
├── .gitlab-ci.yml              # 4-stage CI/CD pipeline
├── sonar-project.properties    # SonarCloud analysis config
├── docker-compose.yml          # Local multi-service orchestration
└── .env.example                # Environment variable template
```

---

## 🔒 Security Highlights

- **Non-root containers**: Both backend and frontend Dockerfiles run as unprivileged users
- **Helmet.js**: HTTP security headers on all API responses
- **JWT authentication**: Stateless token-based auth with configurable expiry
- **Kubernetes Secrets**: Sensitive values stored as K8s secrets (not in plain text)
- **RBAC**: ArgoCD project-level access control with namespace restrictions
- **TLS everywhere**: cert-manager with Let's Encrypt for automatic HTTPS

---

## 📄 License

MIT

---

<p align="center">
  <sub>Built with ☕ and a passion for reliable infrastructure.</sub>
</p>
