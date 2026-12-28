# Link Light (NESimulator)

A browser game about a network engineer's day: tickets, wall jacks, keystone punch-downs,
switch console work, email alerts, vendor visits, and a Rack and Stack build.

- `index.html` is the built game. Open it in a browser to play.
- `src/` holds the parts of the page (styles, markup, game logic, 3D world, UI).
- `build.py` joins `src/` into `index.html`. It expects three.js 0.149 and the Barlow and
  JetBrains Mono fonts under `node_modules`; adjust the paths at the top for your machine.
- `tests/` holds Playwright play-tests. See `README.txt` for how to run them.

All companies, people and products in the game are made up.
