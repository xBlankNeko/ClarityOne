# ClarityOne

A modern dashboard application built with Next.js, TypeScript, and Tailwind CSS. ClarityOne provides a comprehensive platform for insights, simulation, meeting management, and document storage.

## Features

- **Dashboard**: Main overview with key metrics and quick access to recent activities
- **Insights**: Data analytics and reporting tools for comprehensive business intelligence
- **Simulator**: Scenario planning and risk assessment tools for strategic decision making
- **Meetings**: Meeting management, scheduling, and collaboration tools
- **My Documents**: Document library with upload, download, and organization capabilities

## Tech Stack

- **Framework**: Next.js 15.5.0 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4.x
- **Runtime**: React 19.1.0
- **Build Tool**: Turbopack (Next.js built-in)

## Getting Started

### Prerequisites

- Node.js 18.x or later
- npm, yarn, pnpm, or bun package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ClarityOne
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

3. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Available Scripts

- `npm run dev` - Start the development server with Turbopack
- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint for code quality checks

## Project Structure

```
src/
├── app/                    # App Router pages and layouts
│   ├── dashboard/         # Dashboard page (home)
│   ├── insights/          # Insights and analytics page
│   ├── simulator/         # Simulation tools page
│   ├── meetings/          # Meeting management page
│   ├── my-documents/      # Document library page
│   ├── layout.tsx         # Root layout with navigation
│   ├── page.tsx           # Root page (redirects to dashboard)
│   └── globals.css        # Global styles and Tailwind imports
├── components/            # Shared UI components
│   └── Navigation.tsx     # Main navigation bar
└── styles/               # Additional styling (if needed)

public/                   # Static assets
├── favicon.ico
└── [other static files]
```

## Code Organization

- **Pages**: Each major section (Dashboard, Insights, etc.) is organized in its own directory under `src/app/`
- **Components**: Shared UI components are placed in `src/components/`
- **Styles**: Global styles and Tailwind configuration in `src/app/globals.css`
- **Navigation**: Responsive navigation bar with active state highlighting

## Routing

The application uses Next.js App Router with the following routes:

- `/` - Redirects to `/dashboard`
- `/dashboard` - Main dashboard (home page)
- `/insights` - Analytics and insights
- `/simulator` - Simulation tools
- `/meetings` - Meeting management
- `/my-documents` - Document library

## Styling

The application uses Tailwind CSS for styling with:

- Responsive design patterns
- Modern card-based layouts
- Consistent color scheme with light/dark mode support
- System font stack for optimal performance

## Development

### Adding New Pages

1. Create a new directory under `src/app/`
2. Add a `page.tsx` file with your component
3. Update the navigation in `src/components/Navigation.tsx`

### Adding New Components

1. Create new components in `src/components/`
2. Export them for use in pages or other components
3. Follow TypeScript and React best practices

## Production Deployment

The application is production-ready and can be deployed to any platform that supports Next.js:

### Vercel (Recommended)

1. Push your code to a Git repository
2. Connect your repository to [Vercel](https://vercel.com)
3. Deploy automatically on every push

### Other Platforms

1. Build the application: `npm run build`
2. Start the production server: `npm run start`
3. Deploy the built application to your hosting platform

## Learn More

- [Next.js Documentation](https://nextjs.org/docs) - Learn about Next.js features and API
- [Tailwind CSS Documentation](https://tailwindcss.com/docs) - Learn about utility-first CSS
- [TypeScript Documentation](https://www.typescriptlang.org/docs) - Learn about TypeScript

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Run linting and tests: `npm run lint`
5. Commit your changes: `git commit -m 'Add feature'`
6. Push to the branch: `git push origin feature-name`
7. Submit a pull request

## License

This project is private and proprietary.
