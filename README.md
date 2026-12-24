<h1 align="center">Bhanu Prakash Reddy · Digital Universe</h1>

<p align="center">
  <strong><a href="https://portfolio-five-beryl-84.vercel.app/">Visit the live portfolio</a></strong> ·
  <a href="https://portfolio-five-beryl-84.vercel.app/#projects">Explore projects</a> ·
  <a href="https://portfolio-five-beryl-84.vercel.app/#lab">Try the AI lab</a> ·
  <a href="https://linkedin.com/in/bhanu-prakash-reddy-bhavanam-1287753a5">LinkedIn</a>
</p>

<p align="center">
  <a href="https://portfolio-five-beryl-84.vercel.app/">
    <img src="dist/assets/portal-world.webp" width="680" alt="Open Bhanu’s portfolio — a luminous violet portal above a rocky landscape">
  </a>
</p>

I'm Bhanu, a Computer Science and Engineering student specializing in AI and Data Science at SASTRA Deemed University. I build full-stack applications and experiment with machine learning. This portfolio brings six of my projects together with interactive demos of the ideas behind them.

**Live site** · [portfolio-five-beryl-84.vercel.app](https://portfolio-five-beryl-84.vercel.app/)

## Try it out

- **[Project gallery](https://portfolio-five-beryl-84.vercel.app/#projects)** — Swipe, drag, or use the arrow keys to rotate the cards. Search for `XGBoost` to find the credit risk project, then open the front card to read about the architecture and what I learned.
- **[AI lab](https://portfolio-five-beryl-84.vercel.app/#lab)** — Adjust a neuron's inputs, see how a query retrieves relevant notes, or add points to a scatterplot and fit a decision boundary.
- **[Live graphics](https://portfolio-five-beryl-84.vercel.app/#visual-engine)** — Switch between the neural core, galaxy, wave, and torus. Drag to rotate a scene or open it full screen. Graphics settings let you reduce motion and adjust rendering quality.
- **[Portfolio terminal](https://portfolio-five-beryl-84.vercel.app/)** — Choose **Open terminal** and enter `open campusbridge` to jump to a project. Type `help` for all commands.

Press <kbd>Ctrl</kbd> + <kbd>K</kbd> or <kbd>⌘</kbd> + <kbd>K</kbd> to search the site. **Ask Bhanu** searches local portfolio notes, so it works without an external AI service.

## Featured projects

| Project | What it does | Core technologies |
| --- | --- | --- |
| **CampusBridge** | Connects students through interview experiences, community Q&A, and a campus chatbot that cites its sources. | React, Node.js, FastAPI, LangChain |
| **FindIt** | Helps students report missing belongings, search campus listings, and review ownership claims. | React, Express, MongoDB, Cloudinary |
| **Credit Risk ML System** | Demonstrates how a classifier estimates credit risk and how individual features influence a prediction. | XGBoost, SHAP, Streamlit |
| **MiniGram** | Combines a social feed, 24-hour stories, and real-time chat. | React, Express, MongoDB, Socket.IO |
| **SMS Spam Classifier** | Converts text messages into TF-IDF features and classifies them as spam or legitimate. | Python, NLTK, scikit-learn |
| **AI University Companion** | Answers questions using passages retrieved from university PDFs and web pages. | LangChain, Gemini, Chroma |

## How the portfolio works

The site runs in the browser with HTML, CSS, and vanilla JavaScript. Canvas 2D and WebGL render the animated scenes. The gallery uses each card's position on a circle to calculate its depth, scale, and rotation.

| File | What to edit |
| --- | --- |
| [`dist/data.js`](dist/data.js) | Project descriptions, skills, and contact links |
| [`dist/index.html`](dist/index.html) | Page sections, controls, and dialogs |
| [`dist/app.js`](dist/app.js) | Search, terminal commands, and portfolio interactions |
| [`dist/experience.js`](dist/experience.js) | Interactive scenes and classifier demo |
| [`dist/cinematic.js`](dist/cinematic.js) and [`dist/orbit-v4.js`](dist/orbit-v4.js) | Carousel geometry, particles, and scroll animations |

## Run locally

Clone the repository and start a static server with Python 3. No package installation, API keys, or build step are required.

```sh
git clone https://github.com/BhanuPrakashReddy-B/portfolio.git
cd portfolio
python -m http.server 8000 --directory dist
```

Open [localhost:8000](http://localhost:8000). If your system uses `python3`, substitute it for `python` in the last command.

To check carousel geometry, animation coordinates, local retrieval, and the classifier demo, run the test suite with Node.js from the repository root.

```sh
node tests/verify.cjs
```

## Deployment

Vercel deploys the `main` branch from the repository root. [`vercel.json`](vercel.json) sets the output directory to `dist`, which contains the complete static site and its artwork.
