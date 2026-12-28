# LeetCode Hint Coach

An iPhone-first study app for a curated LeetCode/NeetCode problem list. It shows one problem at a time and reveals hints one step at a time, so you get unstuck without being handed the solution.

It is also a testbed for production AI-agent engineering on Amazon Bedrock and AgentCore. That work is planned, not built; see [docs/ROADMAP.md](docs/ROADMAP.md).

## What it does today

- 22 curated problems, each with a NeetCode link.
- One-problem-at-a-time study flow.
- Three progressive hints per problem.
- Solved / review / skip state stored locally on the iPhone.
- Progress dashboard and review queue.
- Direct links to each NeetCode problem.
- Installable on iPhone as a Home Screen web app (PWA).
- Offline app shell through a service worker.

## Run it

It is a static site with no build step:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

On iPhone, open the live copy, published to GitHub Pages from the `leetcode-hint-coach/` folder of [neetcode-submissions](https://github.com/technomad641/neetcode-submissions), in Safari and choose **Share → Add to Home Screen**. The service worker keeps the app shell available offline.

## How it works

The client is deliberately static today: HTML/CSS/JavaScript plus a JSON question catalog. This keeps the core study experience simple and lets progress stay on-device.

| File | Role |
| --- | --- |
| `index.html`, `styles.css` | The single-page UI |
| `app.js` | Study flow, hint reveal, progress and review queue (state in `localStorage`) |
| `questions.json` | The problem catalog: links plus three progressive hints each |
| `sw.js`, `manifest.json` | Offline app shell and Home Screen install |

## Where it's going

1. **Live content pipeline:** sync new problems from a Google Doc and generate hints server-side, without losing on-device progress.
2. **Interactive AI coaching:** a coaching agent that reads your attempt and gives the smallest useful hint.
3. **Production agent platform:** AgentCore Runtime, tracing with correlation IDs, evals and cost controls.

The full plan, architecture decisions and observability design are in [docs/ROADMAP.md](docs/ROADMAP.md).

## License

[MIT](LICENSE)
