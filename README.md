# RouteLab

**[Try the live project](https://nikmehr-portfolio.vercel.app/projects/route-lab/)** · **[Portfolio](https://nikmehr-portfolio.vercel.app/)**

An interactive lab for exploring breadth-first search and A* on an editable grid.

## Features

- Draw or erase walls by dragging, move the start and goal, load a maze, or generate random obstacles.
- Compare explored cells, shortest path length, and measured search time.
- Stop a search animation or reset it without losing the grid.
- Edit with the keyboard: W = walls, S = start, G = goal. Tab into the board; use arrow keys and Space.
- Both algorithms find shortest paths with four-directional movement and equal step costs. A* uses Manhattan distance.

## Run

Serve this folder over HTTP using `python3 -m http.server 3000`, or run the complete portfolio from its root with `npm run dev`.

## Tests

With Node.js 20 or newer:

```sh
npm test
```

`engine.js` contains pure functions; `app.js` handles editing and animation. Tests compare BFS and A* across 100 deterministic obstacle layouts, verify route adjacency and wall avoidance, and cover impossible routes and boundary inputs.

No dependencies, backend, API keys, or external assets. Developed collaboratively with AI assistance. MIT license.
