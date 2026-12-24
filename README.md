# Bhanu Prakash Reddy — Digital Universe

An interactive portfolio featuring six projects, a circular gallery, real-time graphics, and a machine learning lab. The portfolio assistant searches local content. All visuals, scripts, and styles are included in this repository.

## Run locally

Open `dist/index.html` in a browser or run `python -m http.server 8000 --directory dist` from the repository root and visit http://localhost:8000. No API keys, package installation, or build step are required.

## Edit and verify

- Update project information, skills, and contact details in `dist/data.js`. Edit the page structure in `dist/index.html`.
- Keep the artwork in `dist/assets/`. The carousel and scroll effects live in `cinematic.js` and `orbit-v4.js` with matching CSS files.
- Run `node tests/verify.cjs` from the repository root to check gallery geometry, the classifier demo, local search and animated scenes.

## Deploy from GitHub

Import the repository into Vercel with the project root at the repository root. Choose the **Other** preset, skip the build command and keep `dist` as the output directory. The supplied `vercel.json` identifies the static output. Keep the production branch connected to deploy changes from GitHub.

After deployment, open the production URL in a signed-out browser. Check the six project cards, swipe controls, search, project details, and the contact links.
