import { findPath, mazeWalls } from './engine.js';
const $ = id => document.getElementById(id);
const rows = 16, cols = 24, size = rows * cols;
let start = 7 * cols + 2, goal = 7 * cols + 21;
let walls = new Set(), mode = 'wall', drag = null, token = 0, running = false;
let visited = new Set(), path = new Set();
const cells = [];
for (let i = 0; i < size; i++) {
  const cell = document.createElement('button');
  cell.type = 'button'; cell.className = 'cell'; cell.dataset.index = i;
  cell.tabIndex = i === start ? 0 : -1;
  cells.push(cell); $('board').append(cell);
}

function renderCell(i) {
  const cell = cells[i];
  cell.className = 'cell';
  if (walls.has(i)) cell.classList.add('wall');
  if (visited.has(i)) cell.classList.add('visited');
  if (path.has(i)) cell.classList.add('path');
  if (i === start) cell.classList.add('start');
  if (i === goal) cell.classList.add('goal');
  cell.textContent = i === start ? 'S' : i === goal ? 'G' : '';
  const state = i === start ? 'start' : i === goal ? 'goal' : walls.has(i) ? 'wall' : path.has(i) ? 'path' : visited.has(i) ? 'explored' : 'empty';
  cell.setAttribute('aria-label', `Row ${Math.floor(i / cols) + 1}, column ${i % cols + 1}, ${state}`);
}
function render() { for (let i = 0; i < size; i++) renderCell(i); }
function cancel(message = 'Ready to explore') {
  token++; running = false; $('run').disabled = false; $('stop').disabled = true;
  $('board-state').textContent = message;
}
function resetSearch(message = 'Grid updated. Visualize to search again.') {
  cancel(); visited.clear(); path.clear(); render();
  $('explored').textContent = $('path-length').textContent = $('search-time').textContent = '—';
  $('status').textContent = message;
}
function selectMode(next) {
  mode = next;
  document.querySelectorAll('[data-mode]').forEach(button => {
    const selected = button.dataset.mode === mode;
    button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', selected);
  });
}
function edit(i, erase) {
  if (mode === 'wall') {
    if (i === start || i === goal) return;
    if (erase) walls.delete(i); else walls.add(i);
  } else {
    if ((mode === 'start' && i === goal) || (mode === 'goal' && i === start)) return;
    walls.delete(i); if (mode === 'start') start = i; else goal = i;
  }
  resetSearch();
}
function focusCell(i) { cells.forEach(cell => cell.tabIndex = -1); cells[i].tabIndex = 0; cells[i].focus({ preventScroll: true }); }
$('board').addEventListener('pointerdown', e => {
  const cell = e.target.closest('[data-index]'); if (!cell || e.button > 0) return;
  e.preventDefault(); const i = Number(cell.dataset.index); focusCell(i);
  drag = { erase: walls.has(i), last: i, pointer: e.pointerId };
  $('board').setPointerCapture(e.pointerId); edit(i, drag.erase);
});
$('board').addEventListener('pointermove', e => {
  if (!drag) return;
  const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-index]');
  if (!cell || !$('board').contains(cell)) return;
  const i = Number(cell.dataset.index); if (i === drag.last) return;
  drag.last = i; edit(i, drag.erase);
});
function endDrag() { drag = null; }
$('board').addEventListener('pointerup', endDrag);
$('board').addEventListener('pointercancel', endDrag);
$('board').addEventListener('lostpointercapture', endDrag);
$('board').addEventListener('keydown', e => {
  const cell = e.target.closest('[data-index]'); if (!cell) return;
  const i = Number(cell.dataset.index), row = Math.floor(i / cols), col = i % cols;
  const moves = { ArrowUp: row > 0 ? i - cols : i, ArrowDown: row < rows - 1 ? i + cols : i, ArrowLeft: col > 0 ? i - 1 : i, ArrowRight: col < cols - 1 ? i + 1 : i };
  if (e.key in moves) { e.preventDefault(); focusCell(moves[e.key]); }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); edit(i, walls.has(i)); }
});
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => selectMode(button.dataset.mode)));
document.addEventListener('keydown', e => {
  if (['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  const next = { w: 'wall', s: 'start', g: 'goal' }[e.key.toLowerCase()];
  if (next) { e.preventDefault(); selectMode(next); }
});
$('maze').addEventListener('click', () => { walls = mazeWalls(rows, cols, start, goal); resetSearch('Maze loaded. Try both algorithms on the same layout.'); });
$('random').addEventListener('click', () => {
  walls = new Set(Array.from({ length: size }, (_, i) => i).filter(i => i !== start && i !== goal && Math.random() < .26));
  resetSearch('Random walls loaded. A route may or may not exist.');
});
$('clear-walls').addEventListener('click', () => { walls.clear(); resetSearch('Walls cleared. Start with a blank grid.'); });
$('reset-search').addEventListener('click', () => resetSearch('Search reset. Your walls and endpoints are unchanged.'));
$('algorithm').addEventListener('change', () => {
  $('algorithm-note').textContent = $('algorithm').value === 'bfs' ? 'Explores outward, one layer at a time. Finds the shortest path on this grid.' : 'Uses distance to the goal to guide its search. Also finds the shortest path on this grid.';
  resetSearch('Algorithm changed. Run again to compare.');
});
$('speed').addEventListener('input', () => $('speed-label').textContent = `${$('speed').value}×`);
$('stop').addEventListener('click', () => { cancel('Stopped'); $('status').textContent = 'Animation stopped. Visualize again to restart the search.'; });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
$('run').addEventListener('click', async () => {
  resetSearch(); const currentToken = token; running = true;
  $('run').disabled = true; $('stop').disabled = false; $('board-state').textContent = 'Exploring…';
  $('status').textContent = 'Searching the grid. Blue cells have been explored.';
  const before = performance.now();
  const result = findPath({ rows, cols, start, goal, walls, algorithm: $('algorithm').value });
  const duration = performance.now() - before;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (let n = 0; n < result.visited.length; n++) {
    if (currentToken !== token) return;
    const i = result.visited[n]; visited.add(i); renderCell(i); $('explored').textContent = n + 1;
    if (!reduced && n % Number($('speed').value) === 0) await sleep(28);
  }
  for (const i of result.path) {
    if (currentToken !== token) return;
    path.add(i); renderCell(i);
    if (!reduced) await sleep(60 - Number($('speed').value) * 9);
  }
  if (currentToken !== token) return;
  running = false; $('run').disabled = false; $('stop').disabled = true;
  $('path-length').textContent = result.path.length ? result.path.length - 1 : '—';
  $('search-time').textContent = duration.toFixed(2);
  $('board-state').textContent = result.path.length ? 'Path found' : 'No route';
  $('status').textContent = result.path.length ? `Shortest path found: ${result.path.length - 1} steps, ${result.visited.length} cells explored. Switch algorithms to compare the same grid.` : `No path found after exploring ${result.visited.length} ${result.visited.length === 1 ? 'cell' : 'cells'}. Try removing a wall or moving the goal.`;
});
walls = new Set();
for (const col of [8,16]) for (let row = 1; row < rows - 1; row++) if (row !== (col === 8 ? 3 : 12)) walls.add(row * cols + col);
render();
