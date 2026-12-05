This is the portfolio code (sanatpednekar.com).

The site is "one day on a Mumbai local line": a scroll-driven intro film, then
stations for About, Experience, Projects, Skills, Education and Contact.
Design inspired by natsu by Alok Yadav (https://natsu-line.vercel.app/).

## Where to change things

- `src/data.ts`: all the words. Profile, hero lines, experience, projects, skills, education.
- `src/stations.ts`: station names, the Marathi background word for each, and the
  sky colours, clock time and temperature for each part of the scroll.
- `public/Sanat_Pednekar_Resume.pdf`: put your resume here so the Resume links work.

Code map: `src/hero/` (the opening film), `src/sections/` (one file per station),
`src/lib/engine.ts` (scroll, clock and sky), `src/lib/sound.ts` (all sound is
generated in the browser, no audio files), `src/lib/fireworks.ts` (skills canvas).

## Run it locally

    npm install
    npm run dev

## Publish

    git add .
    git commit -m "commit message"
    git push

This builds everything and auto-updates the live site.
