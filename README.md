## Tournament Admin Frontend

This is a Next.js 15 + React 19 admin app for managing a 7-a-side football tournament.

### Structure

```
app/                       # Next.js App Router pages
components/                # Reusable UI components
hooks/                     # Shared hooks
lib/                       # Local libs (mock-data, utils)
public/                    # Static assets
src/
  services/                # API client (axios)
  contexts/                # React Context providers (Auth)
  hooks/                   # Feature hooks (useAuth)
  utils/                   # Helpers
styles/                    # Global CSS
```

### Environment

Copy these variables into your environment:

- `NEXT_PUBLIC_API_BASE_URL` (default: `https://live-code-be.ript.vn/api/v1`)

### API Client

`src/services/api.ts` exposes a preconfigured axios instance with base URL, JSON headers, token injection via `localStorage`, and error normalization.

### State & Data

- React Query providers are wired in `app/layout.tsx` for caching and devtools.
- Toast notifications via `react-toastify` are also wired.

### Testing

- Jest + React Testing Library configured with `jest.config.ts` and `jest.setup.ts`.
- Run tests: `pnpm test`.


