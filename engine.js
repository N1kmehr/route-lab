/** Four-way, unit-cost pathfinding. Pure functions; no DOM or dependencies. */
export function neighbors(index, rows, cols) {
  const row = Math.floor(index / cols), col = index % cols, result = [];
  if (row > 0) result.push(index - cols);
  if (col < cols - 1) result.push(index + 1);
  if (row < rows - 1) result.push(index + cols);
  if (col > 0) result.push(index - 1);
  return result;
}

export function findPath({ rows, cols, start, goal, walls = new Set(), algorithm = 'bfs' }) {
  if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 1 || cols < 1) throw new RangeError('Grid dimensions must be positive integers.');
  const size = rows * cols;
  if (![start, goal].every(n => Number.isInteger(n) && n >= 0 && n < size)) throw new RangeError('Endpoints must be inside the grid.');
  if (!['bfs', 'astar'].includes(algorithm)) throw new RangeError('Unknown algorithm.');
  const visited = [], parents = new Map(), distances = new Map([[start, 0]]);
  if (walls.has(start) || walls.has(goal)) return { visited, path: [] };
  const frontier = [start], closed = new Set();
  let head = 0;
  const heuristic = n => Math.abs(Math.floor(n / cols) - Math.floor(goal / cols)) + Math.abs(n % cols - goal % cols);
  while ((algorithm === 'bfs' && head < frontier.length) || (algorithm === 'astar' && frontier.length)) {
    let current;
    if (algorithm === 'bfs') current = frontier[head++];
    else {
      let best = 0;
      for (let i = 1; i < frontier.length; i++) {
        const score = n => distances.get(n) + heuristic(n);
        if (score(frontier[i]) < score(frontier[best]) || (score(frontier[i]) === score(frontier[best]) && heuristic(frontier[i]) < heuristic(frontier[best]))) best = i;
      }
      current = frontier.splice(best, 1)[0];
    }
    if (closed.has(current)) continue;
    closed.add(current);
    visited.push(current);
    if (current === goal) {
      const path = [goal];
      while (path[0] !== start) path.unshift(parents.get(path[0]));
      return { visited, path };
    }
    for (const next of neighbors(current, rows, cols)) {
      if (walls.has(next) || closed.has(next)) continue;
      const distance = distances.get(current) + 1;
      if (!distances.has(next) || distance < distances.get(next)) {
        distances.set(next, distance);
        parents.set(next, current);
        if (!frontier.includes(next, algorithm === 'bfs' ? head : 0)) frontier.push(next);
      }
    }
  }
  return { visited, path: [] };
}

export function mazeWalls(rows, cols, start, goal) {
  const walls = new Set();
  for (let col = 4; col < cols - 2; col += 4) {
    const gap = ((col / 4) % 2 === 1) ? 2 : rows - 3;
    for (let row = 0; row < rows; row++) if (row !== gap) walls.add(row * cols + col);
  }
  walls.delete(start); walls.delete(goal);
  return walls;
}
