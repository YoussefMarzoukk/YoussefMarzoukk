# Commit Orbit

Click the banner on my GitHub profile to explore my projects. Choose a planet to open a repository, a ring to read its history, or a light to see one commit. Drag to rotate the planets. Tap the astronaut for another joke. Dismiss a speech bubble to stop the automatic jokes until you tap the astronaut again. The project menu lets you jump to any repository.

Comets trace pull requests that other projects merged. Select a comet to see the change and follow its links on GitHub. The three most recent merges have comets. The merged PR count opens the full list.

## How the map stays current

The [GitHub Actions workflow](../.github/workflows/commit-orbit.yml) is scheduled for 17 minutes past each hour. It refreshes the data, builds the animation and map, and deploys the result to GitHub Pages. Everything a visitor sees comes from that build. The browser makes no GitHub API calls.

- A new public repository I own appears when GitHub attributes at least one commit on its default branch to my account. Forks, archived or disabled repositories, my profile, my Pages repository, `.github` and my backup repository are excluded. Add the topic `orbit-hide` to leave a project out of the next refresh.
- The first page features FinPay, RecognaAI and TinyRateLimiter. Other repositories appear alphabetically, three per page. The planet colours come from the repository name. Project cards use the language and description from GitHub. The text in my profile README stays separate from the feed.
- Each ring shows up to 48 commit lights to keep them easy to select. The full history stays available from the ring. Replay uses UTC dates and counts commits across every page. Only public pull requests merged into repositories outside my account appear, starting on their merge date.
- A failed catalogue request or incomplete search stops publication. GitHub limits a search to 1,000 results. If optional merge details are unavailable, the map still links to the pull request.

## Run locally

Use Node.js 24 and npm. From the profile repository root, run

```sh
cd orbit
npm ci
npm test
npm run refresh
npm run preview
```

Open `site/index.html` in a browser. The map works offline. To open the most recent merge directly, append `#pulls`. The refresh command accepts an optional `GITHUB_TOKEN` for higher API limits.

## Build the profile images

```sh
npx playwright install chromium
npm run build
```

Set `ORBIT_BROWSER` to `chrome` to use an installed Chrome browser instead of downloading Chromium. The build uses Canvas for the lettering, lights and ships, Three.js for the planets, and Sharp for GIF encoding. The banner artwork was made with OpenAI image generation using my GitHub avatar as a reference. The build writes the map and banner GIF to `site/`. Only the banner link is added above the original profile README.
