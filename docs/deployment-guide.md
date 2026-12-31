# Deployment Guide

The repository includes `render.yaml` for a Render Blueprint containing a Node.js web service and managed PostgreSQL database.

## Before deployment

1. Replace placeholder business details, email, WhatsApp number, and any content that has not been verified.
2. Run `npm test`, `npm audit --omit=dev`, and browser checks.
3. Confirm SMTP credentials separately using `npm run email:test`.
4. Review the privacy notice with qualified legal counsel.
5. Confirm the public GitHub repository and do not commit `.env` or credentials.

## Render Blueprint

1. Push the repository to GitHub.
2. In Render, select **New > Blueprint**.
3. Connect the GitHub repository containing `render.yaml`.
4. Review the proposed `newton-software-company` web service and `newton-software-company-db` database.
5. Approve creation. Render will inject the database connection string and generate a session secret.

## Required environment variables

Render will request secret SMTP values that are marked `sync: false`:

- `EMAIL_HOST`
- `EMAIL_USER`
- `EMAIL_PASSWORD`
- `EMAIL_FROM`

The recipient is configured as `newtonsoftwareservices@gmail.com` in `render.yaml`.

Do not put SMTP credentials in `render.yaml`, GitHub, or frontend code.

## Initial admin

After database migration, create the first admin using a Render Shell or a controlled one-time process:

1. Open the web service shell.
2. Set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` for that process.
3. Run `npm run db:create-admin`.
4. Remove or unset the temporary admin password values.

Use a strong unique password and do not reuse an email account password.

## Verify deployment

1. Wait for Render to report a successful build and deployment.
2. Open the live `/api/health` endpoint and confirm `{"status":"healthy"}`.
3. Open every public page and verify navigation and assets.
4. Submit an invalid and valid enquiry.
5. Confirm the valid enquiry is stored and the admin dashboard can find it.
6. Confirm status changes, notes, and deletion permissions.
7. Run `npm run email:test` only after SMTP secrets are set, and verify the message arrives at `newtonsoftwareservices@gmail.com`.
8. Test HTTPS, mobile layouts, keyboard navigation, CSRF behavior, and logout.

Do not claim the deployment is complete until Render confirms success and the live website has been tested.

## Automatic deployment

With `autoDeployTrigger: checksPass`, future pushes that pass configured checks can deploy automatically. Confirm the Render service settings and GitHub checks in the Render dashboard.
