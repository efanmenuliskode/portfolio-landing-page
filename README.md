# Portfolio — Zefanya Zachary Soelistiono

Personal Data Science portfolio built with **Astro 5**, **Tailwind CSS v4**, **TypeScript**, and **GitHub REST API**, ready for **Vercel** deployment.

## Features
- **Swiss Editorial + Tech Neo-Brutalism** aesthetic with Electric Cobalt (`#0038FF`) & Acid Lime (`#CCFF00`) accents
- **Dark & Light Mode** toggle with system preference detection & zero-FOUC persistence
- **Bilingual (`ID` / `EN`)** route switching preserving the current page
- **Live GitHub API Integration (`@efanmenuliskode`)**:
  - Automatic GitHub profile card with GitHub avatar & live counters
  - Filterable & searchable repository archive (`/[lang]/projects`)
  - Dedicated **Collaboration Projects** section (configurable in `src/config/collaborations.ts`)
  - Dedicated detail page per repository (`/[lang]/projects/[repo]` and `/[lang]/projects/[owner]/[repo]`) with full rendered `README.md`, language breakdown bar, contributors list, root file tree, and metadata
- **Direct Redirect Contacts**: Email (`mailto:` + copy), Instagram, and GitHub

## Local Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new) (Astro preset is detected automatically).
3. *(Optional, recommended)* Add `GITHUB_TOKEN` (a read-only GitHub Personal Access Token) in **Project Settings → Environment Variables** to raise the GitHub API rate limit from 60 req/hr to 5,000 req/hr.
