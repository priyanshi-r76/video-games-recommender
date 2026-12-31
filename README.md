# What Should I Play?

A web app that helps you choose your next video game. Pick a genre, a platform and how much time you want to spend, and get up to five matches with a short reason for each.

<img width="1297" height="917" alt="image" src="https://github.com/user-attachments/assets/d46c2534-080c-4787-bdb4-7035c3d70258" />

## Features

- Filter by genre, platform and playtime
- Search by title, genre or platform
- Sort by best match, player rating, playtime or title
- Save games to **Play later**, stored in your browser
- Get suggestions on which filter to relax when nothing matches

## How recommendations work

- **Short** means 5 hours or less, and **Long** means more than 5 hours. These are playtimes reported in the dataset, not completion estimates.
- **Best match** ranks the games that fit your filters by Metacritic score, then by player rating.
- Missing fields are hidden. No game cover art is used.

## Data

- **Dataset:** [Video Games Dataset](https://huggingface.co/datasets/atalaydenknalbant/video-games-dataset) by atalaydenknalbant on Hugging Face
- **Original source:** [RAWG](https://rawg.io/) API
- **License listed on the dataset page:** CC0 1.0
- **Original size:** about 900,000 records (last dataset update listed: June 28, 2026)
- **What I used:** a random sample of 300 games with Metacritic scores, keeping only selected columns and dropping rows with missing values

The sample is bundled in `src/games.json`. It is a fixed snapshot, so it doesn't cover every game or update automatically.

## Run locally

Requires Node.js 22 and pnpm 10.

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite.

## Type-check and build

```bash
pnpm exec tsc --noEmit
pnpm build
```

## Tech stack

React, TypeScript, Vite and Tailwind CSS. The app runs in the browser with no backend or API key.

Built with Figma Make.
