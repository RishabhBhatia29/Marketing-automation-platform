# Marketing Automation Platform

A full-stack marketing automation system with a visual flow builder, campaign management, audience segmentation, and real-time job tracking.

---

## Architecture

```
marketing-automation-platform/
├── api/          NestJS REST API (auth, campaigns, segments, events, flows, webhooks)
├── worker/       NestJS BullMQ worker (processes campaign jobs from Redis queue)
├── dashboard/    Next.js 16 frontend (campaigns UI + React Flow visual builder)
└── docker-compose.yml
```

---

## Features

### Campaign Management
- Create campaigns with audience segment filters (country, signup age)
- Start campaigns — fans out one BullMQ job per matched user
- Real-time job tracking with status, attempts, and error details
- Role-based access control: `admin`, `marketer`, `viewer`

### Flow Builder
- Visual drag-and-drop automation builder powered by React Flow
- Node types: Trigger, Filter, Send message, Wait, Webhook, Create ticket
- Per-node properties panel with type-specific config fields
- Export flows as n8n-compatible JSON, import from JSON file
- Save flows to the API with full step + connection graph

### Events & Analytics
- Track email events: `email_opened`, `link_clicked`, `bounced`, `unsubscribed`
- Per-campaign stats: total sent, open rate, click count
- Webhook ingestion endpoint

### Auth
- JWT-based authentication
- bcrypt password hashing
- Role-gated routes on both API and frontend

---

## Tech Stack

| Layer     | Tech |
|-----------|------|
| API       | NestJS, Prisma, PostgreSQL (Supabase), BullMQ |
| Worker    | NestJS, BullMQ, Redis |
| Frontend  | Next.js 16, React 19, Tailwind CSS v4, React Flow |
| Auth      | JWT, bcryptjs |
| Queue     | Redis + BullMQ |
| DB        | PostgreSQL via Prisma ORM |

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database (or Supabase project)
- Redis instance (local or hosted)

---

### 1. Clone the repo

```bash
git clone https://github.com/RishabhBhatia29/Marketing-automation-platform.git
cd Marketing-automation-platform
```

---

### 2. Set up the API

```bash
cd api
npm install
```

Create `api/.env`:

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
DIRECT_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=your_jwt_secret_here
```

Run migrations and start:

```bash
npx prisma migrate deploy
npm run start:dev
```

API runs on **http://localhost:3000**

---

### 3. Set up the Worker

```bash
cd worker
npm install
```

Create `worker/.env`:

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
DIRECT_URL=postgresql://user:password@host:5432/dbname
REDIS_HOST=localhost
REDIS_PORT=6379
```

```bash
npm run start:dev
```

---

### 4. Set up the Dashboard

```bash
cd dashboard
npm install
npm run dev
```

Dashboard runs on **http://localhost:3001** (or the next available port).

Optionally create `dashboard/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

### 5. Start Redis (Docker)

```bash
docker-compose up -d redis
```

Or start everything at once:

```bash
docker-compose up -d
```

---

## API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login, returns JWT |

### Campaigns
| Method | Path | Description |
|--------|------|-------------|
| GET | `/campaigns` | List all campaigns |
| POST | `/campaigns` | Create a campaign |
| POST | `/campaigns/:id/start` | Start a campaign (enqueues jobs) |
| GET | `/campaigns/:id/jobs` | Get jobs for a campaign |

### Segments
| Method | Path | Description |
|--------|------|-------------|
| POST | `/segments` | Create audience segment filters |

### Flows
| Method | Path | Description |
|--------|------|-------------|
| GET | `/flows` | List all saved flows |
| POST | `/flows` | Save a flow |

### Events
| Method | Path | Description |
|--------|------|-------------|
| POST | `/events` | Track an email event |
| GET | `/events/campaign/:id` | Get events for a campaign |
| GET | `/events/campaign/:id/stats` | Get campaign stats |

---

## Database Schema

```
User          — id, email, name, password, role, country, signupDate
Campaign      — id, name, status, scheduledAt
AudienceSegment — campaignId, filters (JSON)
CampaignJob   — campaignId, userId, status, attempts, error
Event         — type, userId, campaignId, metadata
Flow          — name, steps (JSON), connections (JSON), version
```

---

## Dashboard Pages

| Route | Page |
|-------|------|
| `/` | Login |
| `/campaigns` | Campaign list with stats |
| `/campaigns/new` | Create campaign + audience segment |
| `/campaigns/:id` | Campaign detail, metrics, jobs table |
| `/flows` | React Flow visual builder |

---

## License

MIT
