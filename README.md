# Ghiza Family Restaurant & Arabian Mandi — Online Ordering System

Production-ready full-stack ordering platform for Vijayawada, India.

## Architecture
- **Frontend (`frontend/`)**: React 19 + TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, installable PWA (`manifest.webmanifest` + `sw.js`).
- **Backend (`backend/`)**: Django 5.2 LTS + Django REST Framework, PostgreSQL, Redis, Celery (worker & beat), Django Channels (WebSockets).
- **Deployment (`docker-compose.yml` + `nginx/nginx.conf`)**: Nginx + Gunicorn + Uvicorn + Postgres 16 + Redis 7 + Celery worker + Celery beat for Ubuntu 24.04 VPS.
- **Reference Prototypes**: `index.html`, `styles.css`, `data.js`, `customer.js`, `staff.js` (original 26-screen clickable HTML prototype).

## Quick Start (Ubuntu 24.04 VPS with Docker Compose)
```bash
cp .env.example .env
# Edit .env with strong secrets, DB password, Razorpay keys, delivery API key & webhook secret

# Build frontend PWA
cd frontend && npm ci && npm run build && cd ..

# Launch full stack
docker compose up -d --build

# Seed Vijayawada menu & initial staff accounts
docker compose exec gunicorn python manage.py seed_ghiza
```

## Key Features Implemented
- Customer mobile-first ordering (360 px to desktop), veg/non-veg marks, dish options (portion, spice, add-ons, notes), OTP login, Delivery radius distance check, Takeaway 4-digit pickup code, scheduled slots (`12:00–23:00`, min 30 min notice, per-slot capacity), payment status, tracking, My Orders with reorder, About/Policies, Closed/Paused notice.
- Role-based Staff Dashboard (`OWNER`, `MANAGER`, `KITCHEN`) with server-side DRF permissions.
- Live orders Kanban with WebSockets (`/ws/orders/live/`), repeating sound alert, 5-minute respond timer, accept with prep time, reject with reason & auto-refund, and takeaway 4-digit pickup code verification.
- Dark-mode Kitchen Display (`/api/v1/orders/kitchen-tickets/`) that **strictly omits prices and customer phone numbers**.
- Pluggable Delivery Partner Adapter Layer (`backend/delivery/adapters/`): `mock`, `aggregator` (Shadowfax/Porter API), and `own_rider`, timed Celery booking task, HMAC signature-verified webhook (`/api/v1/delivery/webhook/`), and 10-minute unassigned rider alert with Retry.
- Audit log (`AuditLog` model) tracking price, availability, refund, staff, and settings changes.
- Sales & delivery reports with CSV export (`/api/v1/reports/sales/export.csv`).
- System health endpoint (`/api/v1/reports/health/`).

## Running Backend Unit Tests
```bash
cd backend
python manage.py test delivery
```
