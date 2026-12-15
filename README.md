# Nyumba Sure

Nyumba Sure is a Kenyan rental-listing progressive web app (PWA) that connects tenants with verified landlords.

- **Tenants** browse approved rentals, search with AI-assisted queries or on a map, book site visits, and message landlords — no account required.
- **Landlords** register, get verified, list properties for admin approval, and manage bookings, messages, and support tickets.
- **Admins** verify landlords, approve properties, manage users, and monitor platform activity.

## Tech stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Prisma + PostgreSQL · NextAuth · Cloudinary · Mapbox · Brevo · next-pwa

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in database, auth, Cloudinary, Brevo, and Mapbox values
npx prisma migrate deploy
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

See [AGENTS.md](./AGENTS.md) for the detailed project state, architecture, and change log.
