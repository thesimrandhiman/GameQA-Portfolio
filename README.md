# Simran Dhiman, QA portfolio

[![Tests](https://github.com/thesimrandhiman/GameQA-Portfolio/actions/workflows/tests.yml/badge.svg)](https://github.com/thesimrandhiman/GameQA-Portfolio/actions/workflows/tests.yml)

I test games by hand and web apps with code. This is my portfolio, and you can test it yourself:
**[thesimrandhiman.github.io/GameQA-Portfolio](https://thesimrandhiman.github.io/GameQA-Portfolio/)**

![The portfolio's headline, with a small pixel character and four bugs standing on the words](docs/portfolio.png)

## What to try

- **Play the headline.** Four bugs are loose in it. Catch them yourself, or let an automated player do it and compare times.
- **Hunt for bugs.** Five planted bugs appear on the page. Each one you find opens the report I'd write for it.
- **Run the page's checks.** Eight checks run in your browser, next to the Playwright version of each one.
- **Review an AI's tests.** Decide which of three AI-written tests are worth keeping.

## The tests

The Playwright suite is in [`e2e/portfolio.spec.ts`](e2e/portfolio.spec.ts). It has 13 tests, and each runs at desktop and phone size in Chromium. They cover:

- **Content:** pictures load, job dates make sense, and platform totals match the table.
- **Accessibility basics:** images have descriptions and form fields have labels.
- **Layout:** nothing spills off the screen, and menu links lead to real sections.
- **Behaviour:** the headline can be won, a planted bug can be found and fixed, the page's own checks notice the planted bugs, and an empty message is never sent.

[GitHub Actions](.github/workflows/tests.yml) runs the suite on every push to `main` and every pull request, split across two machines.

The test code shown on the page is copied from the spec file at build time by [`scripts/specs.js`](scripts/specs.js), so the two always match.

## Run it yourself

You need Node 20 or newer, and Google Chrome for the Playwright tests.

```sh
npm ci
npm start          # opens the site at localhost:3000/GameQA-Portfolio
npm run test:e2e   # runs the Playwright suite, starting the site if needed
npm test           # runs the unit tests
```

To run the suite against the live site, set `SITE_URL`:

```sh
SITE_URL=https://thesimrandhiman.github.io/GameQA-Portfolio/ npm run test:e2e
```

## Where things are

| Path | What it holds |
| --- | --- |
| `e2e/` | Playwright tests |
| `src/data.js` | Jobs, games, skills and the planted bugs |
| `src/Level.js` | The headline game and its automated player |
| `src/checks.js` | The checks that run in the visitor's browser |
| `src/Review.js` | The AI test review |

Built with React and plain CSS.

## Contact

[LinkedIn](https://linkedin.com/in/simrandhimanqa), or the form on the [site](https://thesimrandhiman.github.io/GameQA-Portfolio/#contact).
