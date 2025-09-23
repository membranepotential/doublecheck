# FactBuddy - SvelteKit + Convex Project

## Tech Stack

- **Frontend**: SvelteKit (Svelte 5) + TailwindCSS
- **Backend**: Convex (database & functions)
- **Language**: TypeScript
- **Styling**: TailwindCSS with typography plugin

## Development Commands

```bash
npm run dev          # Start SvelteKit development server
npm run build        # Build production version
npm run preview      # Preview production build
npm run format       # Format code with Prettier
npm run lint         # Check code formatting
npm run check        # Type check with svelte-check
npx convex dev       # Start Convex development server (run in separate terminal)
npx convex deploy    # Deploy Convex functions to production
```

## Code Style & Formatting

- **Indentation**: Tabs (not spaces)
- **Quotes**: Single quotes
- **Line Length**: 100 characters max
- **Trailing Commas**: None
- **Prettier**: Configured with svelte plugin
- Always run `npm run format` before committing

## Project Structure

```
/
├── convex/           # Convex functions directory
│   └── tasks.ts      # Database queries/mutations
├── src/
│   ├── routes/       # SvelteKit routes
│   ├── lib/          # Shared components/utilities
│   └── app.html      # HTML template
└── static/           # Static assets
```

## Convex Setup Notes

- **Functions Directory**: Currently configured to use `convex/` (root level)
- **Database**: NoSQL document database
- **Real-time**: Automatic subscription updates
- Always run `npx convex dev` alongside `npm run dev` for full functionality

## Current Known Issues

- Convex configuration was pointing to wrong functions directory (`src/convex/` vs `convex/`)
- Make sure to run both dev servers: SvelteKit (`npm run dev`) and Convex (`npx convex dev`)

## SvelteKit Conventions

- Use Svelte 5 syntax (runes: `$state`, `$derived`, `$effect`)
- Components in `/src/lib/` for reusability
- Routes follow file-based routing in `/src/routes/`
- Use `+page.svelte` for pages, `+layout.svelte` for layouts

## TailwindCSS

- TailwindCSS 4.0 with Vite plugin
- Typography plugin available for rich text content
- Utility-first approach preferred

## TypeScript

- Strict type checking enabled
- Use `npm run check` to validate types
- Svelte-specific types in `app.d.ts`
