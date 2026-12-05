# sanatpednekar.com

Sanat Pednekar's portfolio: a mechanical engineer in San Francisco (robotics, aerospace, embedded systems).

A 30-second film plays as you scroll, and then the clock keeps running down the page through dusk, night and the next morning. Every section is a station on the line.

## Stations

| Station | Section | File |
|---|---|---|
| 午後 Afternoon | the film | `src/hero/NatsuHero.tsx` |
| 紹介 About | one line per scroll | `src/sections/About.tsx` |
| 経歴 Experience | departure board, click to open | `src/sections/Experience.tsx` |
| 作品 Projects | postcards, drag along the line | `src/sections/Projects.tsx` |
| 技術 Skills | fireworks | `src/sections/Fireworks.tsx` |
| 終電 Contact | the last train | `src/sections/LastTrain.tsx` |
| 明日 Tomorrow | dawn | `src/sections/Tomorrow.tsx` |

Project pages live at `/project/<slug>` (`src/pages/ProjectPage.tsx`).

## Editing

- Experience, projects, skills, education, email and resume link: `src/data.ts`
- Signal words over the traffic light: `SIGNALS` in `src/hero/config.ts`
- Station names and times: `src/stations.ts`
- Words written in fireworks: `WORDS` in `src/sections/Fireworks.tsx`

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

## Footage

The film is three generated scenes joined together (`public/frames`, 363 WebP frames). The middle scene (signal, crossing, bike ride) comes from flowwall.ai and carries their watermark. Get the creator's permission or swap in your own footage before treating it as yours: put a new video at `source/film.mp4` and run `npm run frames`.
