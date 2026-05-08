# Sales CRM

Full-stack Sales CRM starter.

- **Frontend** — React 18 + TypeScript + Vite + Tailwind + TanStack Query + React Router v6
- **Backend** — Node.js + Express + TypeScript
- **DB** — PostgreSQL via Prisma
- **Cache/Queue** — Redis (ioredis)
- **Auth** — JWT access + refresh tokens

## Quick start

```bash
# 1. env
cp .env.example .env

# 2. infra
npm run db:up           # starts postgres + redis

# 3. deps
npm install             # installs both workspaces

# 4. db
npm run prisma:migrate -- --name init
npm --workspace backend run prisma:seed

# 5. dev
npm run dev             # backend :4000, frontend :5173
```

Default seeded admin: `admin@crm.local` / `admin123`.

## Layout

```
crm/
├── backend/            Express + Prisma API
│   ├── prisma/         schema.prisma, seed.ts
│   └── src/
│       ├── config/     env, prisma, redis, logger
│       ├── middleware/ authenticate, errorHandler
│       ├── modules/    auth, health (feature modules)
│       ├── utils/      jwt, AppError
│       ├── app.ts      express app factory
│       └── server.ts   entrypoint
├── frontend/           Vite + React app
│   └── src/
│       ├── components/ shared UI
│       ├── layouts/    app shell
│       ├── lib/        axios client
│       ├── pages/      route components
│       └── stores/     zustand stores
├── docker-compose.yml  postgres + redis
├── .env.example        all required env vars
└── package.json        npm workspaces root
```

## Scripts (root)

| Command | Description |
|---|---|
| `npm run dev` | Run backend + frontend concurrently |
| `npm run build` | Build both workspaces |
| `npm run lint` | Lint both workspaces |
| `npm run format` | Prettier write |
| `npm run db:up` / `db:down` | Start/stop docker services |
| `npm run prisma:migrate` | Prisma dev migration |
| `npm run prisma:studio` | Prisma Studio GUI |
