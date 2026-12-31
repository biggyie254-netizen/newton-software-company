# Local Development on Windows 10

## Prerequisites

Install and verify these tools in PowerShell:

```powershell
node --version
npm --version
git --version
docker --version
```

The application requires Node.js 20 or later. PostgreSQL 16 is used by the project. Docker Desktop is the easiest local option on Windows 10, but a native PostgreSQL installation also works.

VS Code should open the repository root, which contains `package.json`, `server.js`, `public/`, and `src/`.

## 1. Install dependencies

From the repository root:

```powershell
npm install
```

## 2. Configure environment variables

Copy the example file:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set:

- `DATABASE_URL` to a local PostgreSQL connection string.
- `SESSION_SECRET` to a long random value.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` only while creating the initial admin.
- SMTP values only for email notifications.
- `NOTIFY_EMAIL=newtonsoftwareservices@gmail.com`.

Never commit `.env`. Never use the normal Gmail password for SMTP; use a Gmail app password after enabling the account's required 2-step verification.

For Docker Desktop, start PostgreSQL:

```powershell
docker run --detach --name newton-postgres -e POSTGRES_PASSWORD=choose-a-local-password -e POSTGRES_DB=newton_company -p 5432:5432 postgres:16-alpine
```

Then use this format in `.env`:

```text
DATABASE_URL=postgresql://postgres:choose-a-local-password@127.0.0.1:5432/newton_company
```

## 3. Initialize the database

```powershell
npm run db:migrate
npm run db:create-admin
```

After creating the initial admin account, remove `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env` or disable them in the shell. The password is hashed before storage.

## 4. Start the application

```powershell
npm run dev
```

Open `http://localhost:3000`.

## 5. Test

Run unit tests:

```powershell
npm test
```

Test the health endpoint:

```powershell
curl http://localhost:3000/api/health
```

Test a page, the enquiry form, invalid form handling, admin login, lead search, status updates, notes, and logout in the browser. The enquiry form should show an error for missing fields and a success message for a valid submission.

To test SMTP after configuring credentials:

```powershell
npm run email:test
```

Email success is not established until this command sends and receives a test message.

## Production-like checks

Set `NODE_ENV=production` only when all production secrets, HTTPS configuration, database SSL settings, and the production session secret are available. Do not use test credentials or development session secrets in production.
