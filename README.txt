Link Light source, after the free roam and laptop update.

src/        The parts of the page: style.css, body.html, logic.js, world.js, ui.js,
            office.js (email, alerts, generator tests, vendor, your office, punch-down bench),
            rackstack.js (Rack and Stack, fan noise),
            keystone.js (keystone jack punch-down, faceplate animation, bench),
            desk.js (laptop on the console, sticky notes, the two-monitor start desk),
            menu.js (main menu, profiles, experience level, display options),
            feedback.js (player feedback form)
build.py    Glues the parts, the fonts and three.js into index.html
index.html  The built page, identical to the live artifact
tests/      Browser test scripts (Playwright, headless Chromium with software graphics)

To build:
  npm i @fontsource/barlow @fontsource/barlow-semi-condensed @fontsource/jetbrains-mono
  three.js r188 and its post-processing add-ons are already bundled in vendor/three.r188.min.js (MIT licence).
  To rebuild that bundle: npm i three@0.188.0 esbuild, then bundle vendor/entry.js as an IIFE named THREE.
  Edit the two paths at the top of build.py (source folder and node_modules), then: python3 build.py

To test (paths inside the scripts point at /home/claude/game; change them to match):
  node tests/play2.js <ticket> <fault>   plays one ticket start to finish with real clicks
  node tests/day.js                      checks the day clock, deadlines, bonuses, hold and practice
  node tests/wrong2.js                   checks wrong moves and penalties
  node tests/look.js                     takes screenshots of every view
  node tests/office.js                   email, vendor visit, power test, unsaved config, bench
  node tests/rack.js                     builds a rack start to finish with real drags and clicks
  node tests/keystone.js                 faceplate animation, both sides of the jack, punch and trim, bench with the mouse
  node tests/desk.js                     start desk, laptop plug-in and load wait, sticky notes, link lights, rack deadline
  node tests/menu.js                     main menu, profiles, continue, experience levels, points and career
  node tests/roam.js                     free roam after a ticket, laptop tickets and email anywhere, office computer
  node tests/gear.js                     gear shelf: new profiles start with empty slots, pick up and keep their tools
  node tests/gfx.js <tag>                screenshots of the closet and rack with the lighting effects forced on

src/gfx.js holds the graphics pass (indoor light, surface grain, contact shading, glow). It runs in the closet
only, at High resolution, and switches itself off on slow machines.
  node tests/front.js                    campus menu backdrop with people and scooters, see-through engineer, mouse hand, walk-around button
  node tests/tower.js                    Marlow Tower: elevator, cafeteria ticket with both faults, look-only closets, Brightwell

src/tower.js holds Marlow Tower (four floors, elevator, cafeteria on 2), Brightwell Insurance, and the per-closet
dressing. Every tower floor has its own closet (IDF-T1 to IDF-T4) with its own switch, patch panel and cabling.
The closet named on the current ticket is fully workable; the others can be entered and traced but not changed.
Tickets pick their closet with site:'T2' and so on in logic.js (SITES lists the closets).
Tickets: dana, wifi, exec, marcus, priya (IDF-A), lobby (IDF-T1), cafe (IDF-T2), aiko (IDF-T3), leo (IDF-T4).

Feedback: src/feedback.js posts answers as JSON to the address in <meta name="linklight:feedback"> (set in build.py,
/api/feedback by default). A reply of {"ok":true} counts as received. Anything else keeps the answers in the browser,
and they are sent again the next time the game loads. aws/ holds a template that hosts the game and collects the answers.
  node tests/feedback.js                 opens the form from every place, sends, fails, and sends again
