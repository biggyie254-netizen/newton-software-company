# Newton Software Company

A professional, dependency-light website and lead-management application for Newton Software Company.

The application uses HTML5, CSS3, vanilla JavaScript, Node.js, Express, and PostgreSQL. It includes public company pages, a PELT Security dashboard demonstration, project enquiries, SMTP notification support, and a private admin dashboard.

## Features

- Responsive, accessible public website
- Services, portfolio, about, contact, privacy, and project-request pages
- PELT Security demonstration with clearly labelled sample data
- Validated enquiry API backed by PostgreSQL
- Secure admin sessions and CSRF protection
- Lead search, filtering, statistics, status updates, internal notes, and deletion
- Configurable SMTP notification recipient
- Render Blueprint configuration

## Technology

- Node.js 20+
- Express
- PostgreSQL 16+
- Vanilla HTML, CSS, and JavaScript
- Helmet, express-session, express-rate-limit, bcrypt, and pg

## Local setup

Follow [docs/local-development.md](docs/local-development.md).

Quick start:

```powershell
npm install
Copy-Item .env.example .env
npm run db:migrate
npm run db:create-admin
npm run dev
```

Open `http://localhost:3000`.

## Testing

```powershell
npm test
npm audit --omit=dev
```

The SMTP test sends a real test email after credentials are configured:

```powershell
npm run email:test
```

Email delivery is not considered configured until this command succeeds.

## Project structure

```text
public/       Public pages, styles, scripts, images, and demonstrations
src/
  config/     Database configuration
  controllers/
  database/   Migrations and administration scripts
  middleware/
  routes/
  services/   Email integration
views/        Reserved for server-rendered views
tests/        Automated tests
docs/         Project, privacy, and deployment documentation
server.js     Application entry point
render.yaml   Render Blueprint
```

## Environment variables

Copy `.env.example` and provide local values. Never commit `.env`, database credentials, passwords, SMTP secrets, session secrets, or API keys.

Required application values include:

- `DATABASE_URL`
- `SESSION_SECRET`
- `NOTIFY_EMAIL`
- SMTP host, port, secure setting, user, password, and from address

The initial admin account requires `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` only during `npm run db:create-admin`.

## Deployment

See [docs/deployment-guide.md](docs/deployment-guide.md).

## Security and privacy

The project includes password hashing, secure session cookies, CSRF protection for admin mutations, server-side validation, rate limiting, parameterized SQL, secure HTTP headers, privacy consent, and environment-only secrets.

Review [docs/privacy-notice.md](docs/privacy-notice.md) and obtain qualified legal advice before production launch. The final privacy notice must contain verified business, retention, rights, recipient, and complaint details.
