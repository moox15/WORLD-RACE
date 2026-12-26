# WORLD RACE — 12 Horses Edition

A full-screen TikTok LIVE race overlay: twelve country lanes, one horse per country, live podium/standings, gift-powered movement, and a local gift test panel.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173 and use the browser Full Screen button.

## Gameplay
- Start the race.
- Select a gift from the test panel and send it.
- The gift advances its mapped country's horse by the configured percentage.
- The top-three podium and full standings update as progress changes.
- The first horse to reach 100% wins. Reset or start the next round to race again.

## Current repository scope
This commit adds the horse-race frontend and local gift simulator. The test panel simulates gift events in the browser; it does not itself connect to TikTok LIVE or TikFinity. A backend webhook/socket bridge and persistent admin/database integration must be deployed and configured separately before using real LIVE gifts.

## Notes
- Country list: `src/data/countries.ts`
- Race view: `src/game/RaceScene.tsx`
- Main UI and demo gift mappings: `src/App.tsx`
- Styling: `src/styles.css`
