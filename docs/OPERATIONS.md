# DormPlus Operations Runbook

## Deployment constraints

- Run a single application instance. Realtime SSE is process-local and uploaded files are stored on the local filesystem.
- Mount `storage/uploads` and `storage/backups` on persistent storage.
- Set `DATABASE_URL`, `AUTH_SECRET`, `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`, and `APP_URL`.
- Prisma Client is generated into `src/generated/prisma` (`pnpm db:generate` / `postinstall`). Do not import models from `@prisma/client` after a custom output.
- Use HTTPS in production. Do not run `db:seed` against production data.

## Database backup

Install PostgreSQL client tools so `pg_dump` and `pg_restore` are on `PATH`.

```bash
pnpm db:backup
```

Backups use PostgreSQL custom format and default to `storage/backups`. Set `BACKUP_DIR` to override it. Copy completed backups to storage outside the application host.

## Restore

Restore is destructive. Stop the application, verify the target `DATABASE_URL`, and restore only into an empty maintenance window.

PowerShell:

```powershell
$env:BACKUP_FILE="storage/backups/dormplus-....dump"
$env:CONFIRM_DB_RESTORE="YES"
pnpm db:restore
pnpm exec prisma migrate deploy
```

## Recovery drill

1. Create a backup from a non-production copy.
2. Restore into a new temporary PostgreSQL database.
3. Run `pnpm exec prisma migrate status`.
4. Start DormPlus against the temporary database and verify login, room, lease, payment, and audit pages.
5. Record backup time, restore time, row counts, and any errors. Repeat at least quarterly.

## Incident notes

- Login lockouts expire after 15 minutes.
- Audit records are append-only at the database level.
- For multi-instance deployment, replace process-local SSE and local uploads before adding instances.
