# Architecture implementation status

These repositories establish the backend/dashboard foundations and one connected CMS workflow. They do **not** implement the entire master architecture yet. No deployment or external provider account is created by this setup.

| Architecture area | Current implementation | Still needed |
| --- | --- | --- |
| Runtime and topology | Independent Fastify API and Next.js staff dashboard; Docker and CI | Hosted PostgreSQL/Redis, TLS/proxy, Cloudflare Access and observability provisioning |
| Identity and RBAC | Server-side JWT/JWKS verification, issuer/audience/expiry/MFA checks; staff roles; explicit loopback demo. Dashboard: email + password then emailed 6-digit code screens, in-memory refresh-token rotation, forgot/reset password, invite acceptance, permission matrix | Live API serves these ([contract](AUTH_EMAIL_OTP.md)); still needed: HttpOnly refresh cookie so sessions survive a reload, reset/invite emails with links, passkeys ([API_need_fix.md](../API_need_fix.md)) |
| Content CMS | Validated create/read/update/archive; optimistic versions; immutable snapshots; draft/review/scheduled/published/archived statuses; service and company-content collections editable without deployment | Scheduled publication worker and revision comparison/restoration |
| Dynamic services | Editable domain and subdomain arrays; published catalog endpoint compatible with frontend | Frontend environment wiring and coordinated schema evolution |
| Partnership page | Dashboard page editor manages the copy and structured sections in one schema-validated JSON document; New starts from the current page template and published content is consumed from the backend. The primary CTA routes to `/contact`; there is no separate Apply Now form section. | Create the initial record and publish it; keep the dashboard JSON template synchronized with frontend fallback copy |
| Site copy | Dashboard editor manages grouped shared/page text as validated JSON; New starts with all current frontend copy, and the frontend merges published values over template defaults | Create the initial record and publish it; refresh the dashboard JSON snapshot when frontend fallback copy changes |
| Posts | Dashboard: title, subtitle, cover image with alt text, publish date, Markdown editor with toolbar, shortcuts, inline images and safe preview, category, tags, author, SEO fields, featured flag (maximum two published) | Backend schema for the new fields; media upload endpoint; public-site rendering |
| Case studies | Dashboard: title, tagline, cover, client moniker flag, company quote/overview/address/size/test types, Markdown requirement, 1–10 requirement points, 1–10 engagement items, up to 4 person quotes and up to 4 review links, all reorderable. Records in the old four-part shape load and drop the retired keys on the next save | Backend schema for the new shape; redaction review workflow, private video storage/processing and signed access |
| Team | Dashboard: name, post, photo with alt text, bio, LinkedIn, show-on-site switch, list reordering; public profiles render at `/team/{slug}` | Publish each team record to make its profile available; public reads honour `show_on_site` |
| Reports | Metadata and gated flag only | Private R2/S3 upload, scanning, thumbnails, expiring download tokens and lead verification |
| Audit/persistence | PostgreSQL transactions, migrations, DB-level append-only audit trigger; Redis production rate limiting | Tenant RLS before client data, scoped DB provisioning, backups, retention and offsite/tamper-evident audit export |
| Growth/CRM | Dashboard: inquiry Kanban with drag, keyboard moves, notes and conversion; report-download leads by domain; newsletter subscriber list and export | All `/admin/inquiries`, `/admin/report-leads` and `/admin/newsletter` API endpoints; inquiry intake, Turnstile, corporate email validation, webhooks |
| Newsletter | No send or subscribe endpoint; dashboard list/export screens only | Double opt-in, suppression, SES/Resend, BullMQ workers and deliverability setup |
| Engagements/War-Room | Dashboard: engagements, findings matrix and heatmap, CVSS 3.1 calculator (unit-tested), finding editor, retest queue, deliverables panel | All `/admin/engagements`, `/admin/findings`, `/admin/retests` and deliverable API endpoints; Projects, tenant isolation, CVSS findings, video proof, retests, E2EE, separate client portal |
| Certificates | No verification or signing endpoint; dashboard issue/revoke screens call the API only | Immutable issued/revoked registry and actual cryptographic verification |
| Testing/delivery | Unit/API tests, PostgreSQL concurrency/audit tests; dashboard CVSS and editor unit tests and desktop/mobile E2E for sign-in, publishing and every workspace; reusable CI and opt-in deployment | Load tests, full provider integration tests and independent security review |

The local demo uses memory and loses its records on restart. It is visibly marked and cannot bind externally or run in production. Real mode requires the configured database and MFA identity provider; there is no silent in-memory or authentication fallback. Dashboard access and refresh tokens stay in tab memory; a reload signs out until the API moves the refresh token to an HttpOnly cookie.

## Live API alignment (2026-11-14)

The dashboard now follows the live API (`Cyenetic-Solutions/web-backend` main) for sign-in, token refresh, error messages, CMS reads, media upload, the audit log and account sessions. Everything the backend still has to change, by module and priority, is in [API_need_fix.md](../API_need_fix.md). Until those land, the CRM, governance (users), report-lead, newsletter and War-Room screens will show validation or "not connected" errors against the live API, and saves of the new post, case-study and team fields are rejected by its older content schema.

## Local dev API (2026-10-18)

`./run.sh` starts `dev-api/`, a loopback-only stand-in that serves every dashboard contract except report PDF generation and certificates (both answer 501). It sends sign-in codes, invites and reset links through real SMTP to Mailpit, stores uploads after magic-byte checks on local disk (`.dev-data/uploads`, the default) or in MinIO (`STORAGE_DRIVER=minio`), keeps a SHA-256 hash-chained audit log and enforces the same role matrix. It is for development only: data is a JSON file, there is no malware scanning (uploads report `SKIPPED`), and it does not replace `cyenetic-backend`, which still needs the endpoints listed below.

Every endpoint, with its request, response and required role, is listed in [api_doc.md](../api_doc.md).

## Dashboard screens waiting on the API

The dashboard now has screens for every admin.md module: overview, content and media, CRM, War-Room operations, governance and account. Most of them call endpoints that `cyenetic-backend` does not serve yet. Those screens show "API module not connected" instead of sample data. Only the CMS records, published catalog and legacy audit view work end to end today. Media upload, staff management, sessions, the dashboard summary and audit chain verification also need their API modules. See [DECISIONS.md](DECISIONS.md).

## Blog, case study and team contract changes (2026-10-11)

The dashboard now sends extra fields for posts, case studies and team members, and two new statuses, `on_hold` and `approved`, which must stay hidden from public reads like drafts. `cyenetic-backend` validates these records strictly, so its content schemas and public serializers must be updated to match `services/content.schema.ts` before saves of the new fields succeed against a real API. Delete in the list archives the record (status `archived`); there is no hard-delete endpoint. Image fields upload through `POST /api/v1/admin/media` when the API serves it; until then the editor says upload is not connected and accepts a pasted https URL.

Published CMS responses are intentionally public. Do not put confidential findings, private client identity, credentials, or executable MDX in CMS content. Case-study monikers must be selected before publication; the current metadata flag cannot automatically redact prose.

No tenant-facing persistence has been implemented. Do not add client-portal access until tenant identity, RLS policies, object isolation, and corresponding cross-tenant denial tests exist. The audit database trigger protects normal application writes, not a malicious database owner; use separate least-privilege migration/runtime roles.
