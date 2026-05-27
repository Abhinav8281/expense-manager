# SpendWise Expense Manager

A full-stack Expense Manager capstone project built with Next.js App Router using
**JavaScript and JSX only**. It includes JWT authentication, protected routes, CRUD expense
management, filters, pagination, global state, responsive UI, and deployment support.

## Features

- Registration, login, and logout with hashed passwords and HTTP-only JWT cookies
- Next.js Middleware protection for `/dashboard` and `/api/expenses`
- Expense creation, editing, deletion, search, category filtering, month filtering, and pagination
- Server-rendered dashboard initial data and SWR automatic revalidation after mutations
- Zustand global state for authenticated user information and dynamic expense totals
- ISR landing page, `next/image` artwork, prefetched links, and loading skeletons
- Local JSON storage for development, plus MongoDB support for production persistence

## Stack

- Next.js App Router and route handlers
- JavaScript / JSX (no TypeScript)
- Tailwind CSS
- SWR and Zustand
- JWT (`jose`) and password hashing (`bcryptjs`)
- MongoDB optional production database

## Run Locally

```bash
npm install
copy .env.example .env.local
npm run dev
```

Replace `JWT_SECRET` in `.env.local` with a long random secret. When `MONGODB_URI` is not
provided, accounts and expenses are stored in `data/store.json` for local development.

## API Routes

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register and create a session |
| `POST` | `/api/auth/login` | Log in and create a session |
| `POST` | `/api/auth/logout` | Log out |
| `GET` | `/api/expenses` | Fetch owned expenses |
| `POST` | `/api/expenses` | Add an expense |
| `PUT` | `/api/expenses/[id]` | Edit an owned expense |
| `DELETE` | `/api/expenses/[id]` | Delete an owned expense |

The expense list accepts `search`, `category`, `month` (`YYYY-MM`), `page`, and `pageSize`
query parameters.

## Deploy on Vercel

1. Push the project to GitHub without `node_modules` or `.env.local`.
2. Import the repository at [vercel.com](https://vercel.com).
3. Configure `JWT_SECRET`, `MONGODB_URI`, and optionally `MONGODB_DB` as Vercel environment variables.
4. Deploy and test authentication, expense changes, filters, and mobile responsiveness.

Use MongoDB for deployment because serverless filesystems do not persist `data/store.json`
reliably between requests.

## Performance

The home page is generated with hourly ISR, navigation uses Next.js link prefetching, the
illustration is handled through `next/image`, and the dashboard serves initial data from the
server before SWR performs client updates. Run Lighthouse against the final production
deployment to document the submission score.

## Dependency Advisory Note

As of May 26, 2026, `npm audit` reports a moderate PostCSS advisory through Next.js:
Next `15.5.18` pins `postcss@8.4.31`, and the latest queried Next `16.2.6` publishes the
same dependency version. Monitor future Next.js patch releases and upgrade once it includes
the patched PostCSS dependency.
