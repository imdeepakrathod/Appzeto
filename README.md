# MERN Helpdesk

Production-ready helpdesk application with React, Vite, TypeScript, Tailwind CSS, React Query, Express, MongoDB, and Mongoose.

## Features

- Ticket CRUD API with Mongoose validation.
- Seeded support agents: Riya, Karan, and Dev.
- Auto assignment by lowest load percentage, then fewest active tickets, then alphabetical order.
- Queue fallback when every agent is at capacity.
- Status transition validation with HTTP 400 for invalid moves.
- Optimistic locking on PATCH with required `version`; conflicts return HTTP 409 and the latest ticket.
- Comments endpoint with Closed-ticket rejection.
- Stats endpoint implemented with one aggregation pipeline.
- Filters for status, priority, search, sort, and pagination.
- React ticket list with stats, filters, debounced search, polling, pagination, and cards.
- React create form with React Hook Form and Zod.
- Ticket details with timeline, comments, status update, SLA countdown, optimistic UI, rollback, and conflict modal.
- SLA states: `ok`, `at_risk`, `breached`; breached active tickets escalate priority once and write history.

## Setup

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

The API runs on `http://localhost:5000`.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

## API

- `GET /health`
- `GET /api/tickets`
- `GET /api/tickets/stats`
- `POST /api/tickets`
- `GET /api/tickets/:id`
- `PATCH /api/tickets/:id`
- `PATCH /api/tickets/:id/status`
- `DELETE /api/tickets/:id`
- `POST /api/tickets/:id/comments`

## Status Transitions

- `Open -> In Progress`
- `In Progress -> Resolved`
- `Resolved -> Closed`
- `Resolved -> In Progress`
- `Closed -> no transitions`

Queued tickets are system-promoted to `Open` when capacity becomes available.

## Assignment Rule

Active tickets are `Open` and `In Progress`. Agents are sorted by:

1. Lowest `activeTickets / maxLoad`.
2. Fewest active tickets.
3. Alphabetical agent name.

If all agents are full, the ticket is saved with `assignedAgent = null` and `status = Queued`.

## Optimistic Locking

Every PATCH body must include the current `version`.

```json
{
  "version": 3,
  "status": "Resolved"
}
```

If the stored version differs, the API returns:

```json
{
  "message": "Version conflict",
  "details": {
    "latest": {}
  }
}
```
