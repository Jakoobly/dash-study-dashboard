<p align="center">
  <img src="public/favicon.svg" alt="Dash logo" width="72" />
</p>

<h1 align="center">Dash · Study Dashboard</h1>

<p align="center">
  Track your degree, see where your grades are heading, and keep all of your data on your own device.
</p>

![Overview page with grade average, ECTS progress and semester comparison](docs/screenshots/overview.png)

Dash is a local-first web app for university students. It turns a list of modules into a clear picture of a degree: the current average, ECTS progress, semester trends and realistic forecasts for the final grade. There is no backend, no account and no tracking.

The interface is in German and uses the German grading scale (1.0 is best, 5.0 is a fail). The screenshots show fictional data.

## Features

- **Overview:** ECTS-weighted grade average, degree progress, grade trend and semester comparison.
- **Modules:** add, edit, delete, search, filter and sort modules, including ungraded ones and grades that are still pending.
- **Semesters:** averages and credits per semester, with optional detection of the current semester from your own date ranges.
- **Forecast:** what-if grades for open modules, best and worst case, a target grade calculator, sensitivity analysis and a Monte Carlo simulation with 10,000 runs.
- **Any degree structure:** define your own areas, sub-areas and ECTS targets in the settings.
- **Your data stays yours:** everything is stored in the browser, with validated JSON import, export and backup.
- **Installable:** works offline as a progressive web app.

| Modules                                                                      | Forecast                                                                                            |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| ![Module list with filters, grades and status](docs/screenshots/modules.png) | ![Forecast page with what-if grades and the predicted final average](docs/screenshots/forecast.png) |

## Getting started

You need Node.js 22.22.2+ or 24.15+ with npm.

```sh
git clone https://github.com/Jakoobly/dash-study-dashboard.git
cd dash-study-dashboard
npm ci
npm run dev
```

Open the printed address, usually `http://127.0.0.1:5173`. If PowerShell blocks `npm.ps1`, use `npm.cmd` instead.

The app starts with a few neutral example modules. To explore it with a full degree, go to **Einstellungen** (settings) and import [`docs/demo/demo-study-data.json`](docs/demo/demo-study-data.json).

## Tech stack

React 19, TypeScript (strict), Vite, Tailwind CSS and Recharts. Unit and client tests run with Vitest, browser tests with Playwright.

All calculations are pure functions in [`src/utils`](src/utils), separate from React state and UI. Imported and stored data passes through one validation layer before the app uses it.

| Command             | Purpose                                             |
| ------------------- | --------------------------------------------------- |
| `npm test`          | Unit and client tests                               |
| `npm run test:e2e`  | Browser tests (requires Microsoft Edge)             |
| `npm run lint`      | ESLint                                              |
| `npm run typecheck` | TypeScript check                                    |
| `npm run build`     | Production build, including the progressive web app |

## Privacy

Dash does not send your study data anywhere. If you keep personal defaults in `src/data/study-data.local.json`, that file is ignored by Git, but its contents **are included in local builds**. Never publish a build made with that file present.

## Documentation

The detailed documentation is in German.

- [STARTUP.md](STARTUP.md): setup, personalization, storage, backups and PWA installation
- [STUDY_DATA_FORMAT.md](docs/STUDY_DATA_FORMAT.md): JSON format and validation rules
- [TODO.md](docs/TODO.md): planned improvements
- [CODE_QUALITY.md](CODE_QUALITY.md): technical findings and how they were resolved
- [AGENTS.md](AGENTS.md): working instructions for AI coding agents

## License

[MIT](LICENSE)
