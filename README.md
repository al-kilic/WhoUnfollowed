<div align="center">

# WhoUnfollowed

**Open-source follower and unfollower tracker for Instagram, Threads and TikTok. See who doesn't follow you back without giving anyone your password.**

Drop the data export the app already gives you. Your browser reads it and shows the full picture in seconds. Nothing is uploaded, and the code that reads your file is right here, so you don't have to take our word for it.

[![GitHub stars](https://img.shields.io/github/stars/al-kilic/WhoUnfollowed?style=flat-square&color=01696F)](https://github.com/al-kilic/WhoUnfollowed/stargazers)
[![Web app license: AGPL-3.0](https://img.shields.io/badge/web-AGPL--3.0-01696F?style=flat-square)](./LICENSE)
[![Core license: MPL-2.0](https://img.shields.io/badge/core-MPL--2.0-A84B2F?style=flat-square)](./packages/core/LICENSE)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

[**Try it at whounfollowed.co**](https://whounfollowed.co) · [See it with sample data](https://whounfollowed.co/app/results?sample=1) · [How it works](#how-it-works) · [Privacy](#privacy) · [Self-hosting](#self-hosting)

<img src="./docs/readme/home.png" alt="WhoUnfollowed homepage: drop your export ZIP, no password needed" width="820" />

</div>

---

## Why this exists

Most "who unfollowed me" apps ask for your Instagram password. They log in as you from their own servers, which breaks Instagram's terms, gets accounts checkpointed or action-blocked, and hands your login to a stranger. We checked the 30 most-rated unfollower apps on the US App Store in November 2026: **12 need your Instagram account, and none says it reads Instagram's own export** ([full study](https://whounfollowed.co/research/instagram-unfollower-apps)).

There is a safer way. Instagram, Threads and TikTok all let you download your own data, including your followers and following lists. WhoUnfollowed reads that file **inside your browser tab**. No upload, no server round trip, no login.

Closed-source trackers ask you to trust a privacy policy. Here the web app is AGPL-3.0 and the parser that touches your data is MPL-2.0, both in this repository. Read the code instead.

**If that's the kind of tool you want to exist, a ⭐ helps other people find it.**

<div align="center">
<img src="./docs/readme/results.png" alt="Results screen with sample data: 87 people don't follow you back, with Keep, To unfollow and Later buttons" width="820" />
<br /><sub>Sample data. Every name is made up.</sub>
</div>

## What you get

- Everyone you follow who doesn't follow you back, plus your fans and mutuals
- **Who unfollowed you** between two exports, with dates
- A triage list (Keep, To unfollow, Later) that remembers your choices in this browser
- One-click CSV export of any list
- Works with Instagram, Threads and TikTok exports
- Free to see who doesn't follow you back, no account needed

| | |
|---|---|
| Data sent to a server to see your results | 0 bytes |
| Instagram API calls | 0 |
| Passwords asked for | 0 |
| Typical parse time | a few seconds |

## How it works

1. Request your data: Accounts Center > Your information and permissions > Export your information. Pick **Followers and following**, format **JSON**.
2. Download the ZIP the app emails you (usually minutes).
3. Drop it on [whounfollowed.co](https://whounfollowed.co). Don't unzip it.
4. The parser in [`packages/core`](./packages/core) reads only the follower files out of the ZIP, in your browser, and renders the report.

Do it again in a few weeks and upload the newer ZIP: anyone missing from the newer followers list unfollowed you.

Step-by-step guide with screenshots: [How to export your Instagram data](https://whounfollowed.co/how-to-export).

## Plans

- **Free**: see who doesn't follow you back, fans, mutuals, CSV. No account.
- **Pro AI** (beta): history across exports, Radar, and an Instagram coach in Studio. Paid subscription.
- **Lifetime**: one-time purchase.

Current prices: [whounfollowed.co/pricing](https://whounfollowed.co/pricing).

## Tech stack

A TypeScript monorepo managed with [Turborepo](https://turbo.build/) and [pnpm workspaces](https://pnpm.io/workspaces).

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16](https://nextjs.org/) (App Router, Turbopack) |
| Language | TypeScript 5 (strict) |
| UI | React 19, [Tailwind CSS v4](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/) |
| Components | [Base UI](https://base-ui.com/), [Lucide](https://lucide.dev/), [Recharts](https://recharts.org/) |
| Client state | [Zustand](https://github.com/pmndrs/zustand) |
| Local storage | [Dexie](https://dexie.org/) (IndexedDB) |
| Tooling | [Turborepo](https://turbo.build/), pnpm, ESLint, Prettier, Husky |
| Infrastructure | [Hetzner Cloud](https://www.hetzner.com/cloud/), Docker, Caddy, PostgreSQL 16 |

Requires Node ≥ 20 and pnpm ≥ 9.

## Repository layout

```
WhoUnfollowed/
├── apps/
│   └── web/            # Next.js 16 web app (AGPL-3.0)
├── packages/
│   ├── core/           # ZIP parsing and follower-diff engine (MPL-2.0)
│   └── ui/             # Shared component library
├── docs/               # Format notes and architecture docs
├── turbo.json          # Turborepo pipeline
└── pnpm-workspace.yaml # Workspace definition
```

## Getting started

### Prerequisites

- Node.js ≥ 20
- pnpm ≥ 9 (`npm install -g pnpm`)

### Install and run

```bash
git clone https://github.com/al-kilic/WhoUnfollowed.git
cd WhoUnfollowed
pnpm install

# Start every app in dev mode (Turbopack)
pnpm dev
# Web app: http://localhost:3000
```

### Common scripts

```bash
pnpm build       # Build all packages and apps
pnpm typecheck   # Type-check the workspace
pnpm lint        # Lint
pnpm test        # Run the test suite (Vitest)
pnpm clean       # Remove build artifacts
```

## Privacy

The privacy model is short enough to fit here in full:

- The ZIP is read by JavaScript inside your browser tab.
- On the **free plan**, nothing is stored and nothing is sent anywhere.
- With an account, only the snapshots you explicitly save to the cloud are stored, encrypted, so you can compare them across devices.
- No Instagram login. No third-party API calls. No credential storage.

The parsing engine lives in [`packages/core`](./packages/core) under the MPL-2.0 license, so anyone can read exactly what happens to their data.

Full policy: [whounfollowed.co/privacy](https://whounfollowed.co/privacy).

## Self-hosting

The full web app is open source. Clone the repo, copy the variables from `.env.example`, and run `pnpm dev` (or build the Docker image for production).

**Included out of the box:** the entire free tier, plus Radar, snapshot comparison, the triage workflow, and CSV export, all running locally.

**Requires backend infrastructure:** Pro features depend on a server by design. Cross-device snapshot history, email alerts on new unfollowers, and long-term trend charts store data server-side and will not work in a purely local build unless you run the backend yourself.

### Docker quickstart

`ops/Dockerfile` builds a production image of the web app (Node 20, pnpm, Next.js standalone output). From the repository root:

```bash
docker build -f ops/Dockerfile --build-arg UMAMI_OFF=1 -t whounfollowed .
docker run -p 3000:3000 whounfollowed
```

Then open http://localhost:3000. The free tier needs no environment variables.

- `UMAMI_OFF=1` turns off the analytics tag, which otherwise reports to whounfollowed.co's own Umami.
- Payments stay off unless `NEXT_PUBLIC_PAYMENTS_ENABLED=true`, so every feature is free.
- `NEXT_PUBLIC_*` values are fixed when the image is built. Passing them to `docker run -e` doesn't change what the browser gets. Without `NEXT_PUBLIC_SITE_URL`, canonical URLs and share tags point to whounfollowed.co.
- Email is optional. Without `RESEND_API_KEY`, email features are skipped.
- For accounts and sync you need Postgres and the rest of the stack: see `ops/.env.example` for `DATABASE_URL`, `POSTGRES_*`, `AUTH_SECRET` and `CRON_SECRET`.

The first build takes a few minutes. The image listens on port 3000 and runs as a non-root user.

## Roadmap

- [x] Single-snapshot non-follower analysis
- [x] CSV export
- [x] Radar health score
- [x] Snapshot comparison (who unfollowed between dates)
- [x] Follower growth charts
- [x] Light and dark themes
- [x] Mobile-responsive layout
- [x] Encrypted cloud sync for Pro snapshots
- [ ] iOS app
- [ ] Android app

Release notes: [whounfollowed.co/changelog](https://whounfollowed.co/changelog).

## Contributing

Stars, issues and pull requests all help. Look for issues labelled [`good first issue`](https://github.com/al-kilic/WhoUnfollowed/labels/good%20first%20issue) if you want a place to start, or ask in [Discussions](https://github.com/al-kilic/WhoUnfollowed/discussions).

The project is under active development. Issues for bugs and feature requests are welcome, and so are pull requests. For anything substantial, please open an issue first so we can align on direction.

## License

This repository uses an open-core model:

- **Web app** ([`apps/web`](./apps/web)): [AGPL-3.0](./LICENSE). If you run a modified version as a network service, you must publish your source.
- **Core engine** ([`packages/core`](./packages/core)): [MPL-2.0](./packages/core/LICENSE). Use it freely in any project. Modifications to the licensed files stay open, the rest of your code does not have to.

## Contact

Built by [Alan Kılıç](https://github.com/al-kilic) · [email me](mailto:iam@alankilic.com) · [alankilic.com](https://alankilic.com)

Not affiliated with Instagram or Meta.
