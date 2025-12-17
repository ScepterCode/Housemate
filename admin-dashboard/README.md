# Housemate Admin Dashboard

Web-based admin moderation dashboard for the Housemate platform.

## Features

- **Admin Authentication**: Role-based access control for admins and moderators
- **Flagged Listings**: Review and moderate AI-flagged apartment listings
- **ID Verifications**: Approve or reject user identity verification requests
- **User Reports**: Manage user-submitted reports and complaints

## Tech Stack

- React 18
- TypeScript
- React Router v6
- Vite
- Axios

## Getting Started

### Prerequisites

- Node.js 18+
- Backend API running on http://localhost:3000

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
```

The dashboard will be available at http://localhost:3001

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
admin-dashboard/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── Layout.tsx    # Main layout with sidebar navigation
│   │   └── PrivateRoute.tsx
│   ├── context/          # React context providers
│   │   └── AuthContext.tsx
│   ├── pages/            # Page components
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── FlaggedListingsPage.tsx
│   │   ├── VerificationsPage.tsx
│   │   └── ReportsPage.tsx
│   ├── services/         # API services
│   │   └── api.ts
│   ├── types/            # TypeScript type definitions
│   │   └── index.ts
│   ├── App.tsx           # Main app component
│   └── main.tsx          # Entry point
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Authentication

The dashboard requires admin or moderator role to access. Login credentials are validated against the backend API.

Admin users must have `role: 'admin'` or `role: 'moderator'` in their user profile.

## API Integration

The dashboard communicates with the backend API at `/api/v1/moderation/*` endpoints:

- `GET /moderation/flagged-listings` - Get flagged listings
- `PATCH /moderation/listings/:id/approve` - Approve listing
- `PATCH /moderation/listings/:id/reject` - Reject listing
- `GET /moderation/verifications/pending` - Get pending verifications
- `PATCH /moderation/verifications/:id/approve` - Approve verification
- `PATCH /moderation/verifications/:id/reject` - Reject verification
- `GET /moderation/reports` - Get user reports
- `PATCH /moderation/reports/:id/resolve` - Resolve report

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Environment Variables

- `VITE_API_URL` - Backend API base URL (default: http://localhost:3000/api/v1)

## Security

- JWT tokens stored in localStorage
- Automatic token refresh on API requests
- Redirect to login on 401 responses
- Role-based access control

## License

Private - Housemate Platform
