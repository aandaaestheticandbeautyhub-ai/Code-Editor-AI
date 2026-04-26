# Workspace

## Overview

Pointer.Dev — a beginner-friendly AI-powered web code editor (Monaco + AI chat) running in a pnpm workspace monorepo using TypeScript. Auth via Clerk (Google + email). PostgreSQL tracks signups and AI usage. Hidden admin panel at `/admin-x7k9-panel` (Basic-auth, server-side credentials in `ADMIN_USERNAME`/`ADMIN_PASSWORD` env vars, defaults: `Azan` / `Pak17350`).

## Artifacts

- `artifacts/codepilot-ai` — React + Vite frontend (the editor UI)
- `artifacts/api-server` — Express 5 API serving the AI endpoints
- `artifacts/mockup-sandbox` — Canvas/component sandbox

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Editor**: Monaco (`@monaco-editor/react`)
- **AI**: OpenAI via Replit AI Integrations (`@workspace/integrations-openai-ai-server`)
- **Validation**: Zod (`zod/v4`), generated from OpenAPI
- **API codegen**: Orval (from OpenAPI spec)

## API endpoints (under `/api`)

All `/ai/*` endpoints require a signed-in Clerk session.

- `POST /ai/fix` — fix code, returns `{ fixedCode, explanation }`
- `POST /ai/explain` — explain code, supports `beginnerMode`
- `POST /ai/chat` — general chat, accepts `messages[]` and optional code context
- `POST /ai/generate-project` — generate a multi-file project from a prompt
- `POST /admin/login` — Basic-auth check for admin credentials
- `GET /admin/stats` — Basic-auth, returns user/usage statistics

## Database

- `users` — signups (clerk_user_id, email, name, created_at, last_seen_at)
- `ai_request_logs` — one row per AI request (clerk_user_id, request_type, created_at)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
