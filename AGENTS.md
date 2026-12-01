# Repository Guidelines

## Project Structure & Module Organization

- `server.js` starts Express, serves `public/`, mounts the routers in `routes/` under `/api`, and serves the printable invoice.
- Keep HTTP handling in `routes/` and business logic in `lib/`. Checkout uses `lib/pricing.js`, `lib/tax.js`, and `lib/coupons.js`. Printable invoices calculate figures separately in `lib/invoice.js`.
- Browser HTML, CSS, and JavaScript live in `public/`. Shop and pricing settings live in `config.js`, and `lib/store.js` reads and writes `data/db.json`. See [the architecture diagram](docs/architecture.svg).

## Build, Test, and Development Commands

- `npm ci` installs the dependencies pinned in `package-lock.json`.
- `npm start` runs `node server.js`. Open `http://localhost:3000` or set `PORT` to change the listening port. There is no build step.
- `npm test` currently exits with a placeholder error. The repository has no configured test framework, coverage threshold, or test naming convention.

## Coding Style & Naming Conventions

Match surrounding JavaScript. Use two-space indentation, single quotes, semicolons, and camelCase for functions and variables. Server modules use CommonJS (`require()` and `exports` or `module.exports`). Keep filenames lowercase and descriptive, such as `pricing.js` and `inventory.js`. There is no configured formatter or linter.

## Testing Guidelines

Use a disposable checkout or a backed-up local copy of `data/db.json` for manual checks because order and settlement requests write to it. For pricing changes, compare the cart preview, saved order, and printable invoice. Include mixed GST slabs and a capped coupon, and record expected and observed amounts. For stock or Khata changes, check placement and cancellation and inspect the resulting stock and balance.

## Commit & Pull Request Guidelines

Existing commits use short, plain-language subjects, such as `invoice page for accountant`. Keep commits focused. In pull requests, describe the behavior change, link the issue if available, and include verification steps and results. Add screenshots for visible changes, especially printable invoices. Review diffs for accidental changes to `data/db.json` and keep real customer data and credentials out of examples.
