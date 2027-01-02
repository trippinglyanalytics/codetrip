# CodeTrip: Trippingly Analytics portfolio

Source for [trippinglyanalytics.com](https://trippinglyanalytics.com/), LaMar Triplett's analytics, project management, and technology portfolio. The site is static HTML, CSS, and JavaScript with no framework and no runtime dependencies.

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Homepage, project library, about, and contact |
| `projects/` | Project pages, demo scripts, images, and documents |
| `style.css`, `script.js`, `icons.svg` | Shared design, navigation and filters, and icons |
| `404.html`, `robots.txt`, `sitemap.xml` | Error page and search engine files |
| `scripts/build.js` | Copies the public files into `dist/` |
| `tests/` | Automated checks run against the build |

## Run locally

```bash
npm ci
npm run build
npm test
python3 -m http.server 8080 --directory dist
```

Then open <http://localhost:8080>.

## Add a project

1. Add `projects/<name>.html`, using an existing project page as the starting point. Give it a unique title, description, and canonical URL.
2. Add a card to the project library in `index.html` with a `data-category` of `analytics`, `strategy`, `cybersecurity`, `backend`, `cloud`, or `interactive`.
3. Add the page to `sitemap.xml`.
4. Update the project counts in `tests/smoke.test.mjs` and the "Showing 6 of 20" text in `index.html`.

New root-level files must also be added to the list in `scripts/build.js`, or they will not be published. Web, image, and PDF files in `projects/` are published automatically, so keep private or unredacted material out of that folder.

## Deployment

- **CI** (`.github/workflows/ci.yml`) builds and tests every branch push and pull request.
- **GitHub Pages** (`.github/workflows/static.yml`) builds, tests, and publishes `dist/` when `main` is updated. The custom domain is configured in the repository's Pages settings.

To roll back a release, revert the merge commit on `main`. The Pages workflow then republishes the previous version.

## Run with Docker

The container builds the same `dist/` output and serves it with Nginx. It is separate from the live GitHub Pages deployment.

```bash
docker build -t portfolio-app .
docker run --rm -p 8080:80 portfolio-app
```
