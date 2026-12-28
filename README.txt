Link Light source, after the free roam and laptop update.

src/        The parts of the page: style.css, body.html, logic.js, world.js, ui.js,
            office.js (email, alerts, generator tests, vendor, your office, punch-down bench),
            rackstack.js (Rack and Stack, fan noise),
            keystone.js (keystone jack punch-down, faceplate animation, bench),
            desk.js (laptop on the console, sticky notes, the two-monitor start desk),
            menu.js (main menu, profiles, experience level, display options)
build.py    Glues the parts, the fonts and three.js into index.html
index.html  The built page, identical to the live artifact
tests/      Browser test scripts (Playwright, headless Chromium with software graphics)

To build:
  npm i three@0.149.0 @fontsource/barlow @fontsource/barlow-semi-condensed @fontsource/jetbrains-mono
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
