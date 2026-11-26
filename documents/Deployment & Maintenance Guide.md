# PLANFORI
## Deployment & Maintenance Guide

**Product:** Planfori  
**Version:** 1.0  
**Environments:** `local`, `staging`, `production`

---

## 1. Environment Topology

| Component | Hosting / Platform | Environments |
|---|---|---|
| **Mobile App (iOS & Android)** | Expo EAS Build + Apple App Store & Google Play Store | `development`, `preview` (Beta), `production` |
| **Backend API & BullMQ Worker** | Containerized Docker (AWS ECS / Render / Railway) | `staging`, `production` |
| **PostgreSQL & Redis** | Managed Cloud DB (AWS RDS / Neon / Upstash Redis) | `staging`, `production` |
| **Marketing Website & Admin** | Vercel (Next.js) | `preview`, `production` |
| **Object Storage** | Cloudflare R2 or AWS S3 + CDN | `staging`, `production` |

---

## 2. Environment Variables & Secrets

Never commit `.env` files to source control. Manage secrets via GitHub Actions Secrets, Vercel Env, and the cloud host's secret manager.

### Required Backend (`api`) Variables
* `NODE_ENV` (`staging` | `production`)
* `PORT` (default `3000`)
* `DATABASE_URL` (PostgreSQL connection string with SSL enabled)
* `REDIS_URL` (Redis connection string)
* `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` (256-bit random secrets)
* `JWT_ACCESS_TTL` (`15m`), `JWT_REFRESH_TTL` (`30d`)
* `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
* `RESEND_API_KEY` (transactional email)
* `EXPO_ACCESS_TOKEN` / `FCM_SERVER_KEY` (push notifications)
* `SENTRY_DSN` (error tracking)

### Required Mobile (`mobile`) Variables
* `EXPO_PUBLIC_API_URL` (`https://api.planfori.com/api/v1`)
* `EXPO_PUBLIC_SENTRY_DSN`

---

## 3. CI/CD Deployment Pipeline

```mermaid
flowchart LR
    PR["Pull Request"] --> CI["GitHub Actions CI\nLint, Typecheck, Unit & Integration Tests"]
    CI -->|"Merge to main"| STG["Deploy Staging API + Run Prisma Migrations"]
    STG --> WEB_STG["Deploy Preview Marketing Site"]
    CI -->|"Release Tag v1.x.x"| PROD_DB["Backup Prod DB + Run Migrations"]
    PROD_DB --> PROD_API["Deploy Production API & Worker"]
    PROD_API --> EAS["EAS Build (iOS .ipa / Android .aab)"]
    EAS --> STORES["Submit to App Store & Google Play"]
```

### Database Migration Procedure
1. Always generate migrations locally via `npx prisma migrate dev --name <change>`.
2. In CI/CD, run `npx prisma migrate deploy` **before** rolling out the new API container.
3. Keep migrations backward-compatible (add nullable columns first, backfill, then enforce constraints) so zero-downtime deployments succeed.

---

## 4. Mobile App Release & OTA Updates

* **Native Store Releases (`.aab` / `.ipa`):** Required whenever native dependencies, permissions, or Expo SDK versions change. Built via `eas build --platform all --profile production` and submitted via `eas submit`.
* **Over-The-Air (OTA) Updates:** JS/TS bug fixes and UI copy updates can be shipped rapidly to existing users via `eas update --branch production` without waiting for store review.

---

## 5. Monitoring, Logging & Alerting

* **Error Tracking (Sentry):** Captures unhandled API exceptions, mobile JS crashes, and native crash stack traces with release tags.
* **Health Checks:** `GET /api/v1/health` checks PostgreSQL and Redis connectivity. Cloud load balancer polls every 30s and alerts on 3 consecutive failures.
* **Queue Monitoring:** Monitor BullMQ dead-letter queues for failed reminder notifications or emails; alert if failure rate > 2%.
* **Structured Logs:** JSON logs (`pino`) shipped to log aggregator with `request_id`, `user_id` (anonymized/hashed), `status_code`, and `duration_ms`.

---

## 6. Backup, Recovery & Maintenance Runbook

### Automated Backups
* **PostgreSQL:** Daily automated snapshots retained for 30 days + Point-In-Time Recovery (PITR) WAL archiving enabled (RPO <= 24h, target < 5m with PITR).
* **Object Storage:** Versioning enabled on production S3/R2 buckets.

### Routine Maintenance Checklist
* **Weekly:** Review Sentry top errors, BullMQ failed jobs, and API p95 latency trends.
* **Monthly:** Review DB slow query logs, index usage, and dependency security alerts (Dependabot / `npm audit`).
* **Quarterly:** Test database snapshot restoration into a temporary staging instance to verify recovery procedures.
* **Secret Rotation:** Rotate `JWT_*` secrets, S3 keys, and third-party API keys every 6 months or immediately upon any suspected exposure.
