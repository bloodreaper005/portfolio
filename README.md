This is the portfolio code (sanatpednekar.com).

The site is "one day on a Mumbai local line": a scroll-driven intro film, then
stations for About, Experience, Projects, Skills, Education and Contact.
Design inspired by natsu by Alok Yadav (https://natsu-line.vercel.app/).

## Time of day

The whole site follows the visitor's real local time. Their rough location comes
from the browser's time zone (no permission prompt, nothing is sent anywhere),
and `src/lib/sky.ts` works out the sun's height, sunrise, sunset and the moon's
phase from it. The colours, the sun or moon in the opening scene, the lit
windows at night and the clock all come from that.
Idea borrowed from https://piyushkasle.dev/.

Preview any time of day by adding one of these to the URL:

    ?at=21:30
    ?sky=dawn   ?sky=morning   ?sky=noon   ?sky=golden   ?sky=dusk   ?sky=night

## Where to change things

- `src/data.ts`: all the words. Profile, hero lines, experience, projects, skills, education.
- `src/stations.ts`: station names and subtitles.
- `src/lib/sky.ts`: the sky colours for each height of the sun.
- `public/Sanat_Pednekar_Resume.pdf`: put your resume here so the Resume links work.

Code map: `src/hero/` (the opening film), `src/sections/` (one file per station),
`src/lib/engine.ts` (scroll), `src/lib/sky.ts` (time of day), `src/lib/sound.ts` (all sound is
generated in the browser, no audio files), `src/lib/fireworks.ts` (skills canvas).

## Run it locally

    npm install
    npm run dev

## Publish

    git add .
    git commit -m "commit message"
    git push

This builds everything and auto-updates the live site.
