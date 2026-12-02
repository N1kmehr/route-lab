import test from 'node:test';
import assert from 'node:assert/strict';
import { findPath, neighbors, mazeWalls } from '../engine.js';
test('BFS finds the known shortest path without crossing walls', () => {
  const options = { rows: 3, cols: 4, start: 0, goal: 3, walls: new Set([1,5]) };
  const result = findPath(options);
  assert.equal(result.path.length - 1, 7);
  result.path.forEach((n, i) => { assert.ok(!options.walls.has(n)); if (i) assert.ok(neighbors(result.path[i-1],3,4).includes(n)); });
});
test('no route, identical endpoints, blocked endpoints and row boundaries', () => {
  assert.deepEqual(findPath({rows:2,cols:3,start:0,goal:5,walls:new Set([1,3])}).path, []);
  assert.deepEqual(findPath({rows:2,cols:3,start:2,goal:2}).path, [2]);
  assert.deepEqual(findPath({rows:2,cols:3,start:0,goal:5,walls:new Set([5])}).path, []);
  assert.ok(!neighbors(2,2,3).includes(3));
});
test('A* agrees with BFS across 100 deterministic obstacle layouts', () => {
  let seed=612;
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/2**32;};
  for(let trial=0;trial<100;trial++){
    const walls=new Set(Array.from({length:80},(_,i)=>i).filter(i=>i!==0&&i!==79&&random()<.3));
    const opts={rows:8,cols:10,start:0,goal:79,walls};
    const bfs=findPath(opts),astar=findPath({...opts,algorithm:'astar'});
    assert.equal(astar.path.length,bfs.path.length);
    assert.equal(new Set(astar.visited).size,astar.visited.length);
    astar.path.forEach((n,i)=>{assert.ok(!walls.has(n));if(i)assert.ok(neighbors(astar.path[i-1],8,10).includes(n));});
  }
});
test('maze preset is traversable and excludes endpoints',()=>{
  const opts={rows:16,cols:24,start:170,goal:189};
  const walls=mazeWalls(opts.rows,opts.cols,opts.start,opts.goal);
  assert.ok(!walls.has(opts.start)&&!walls.has(opts.goal));
  assert.ok(findPath({...opts,walls}).path.length>0);
});
test('rejects invalid dimensions, positions and algorithm',()=>{
  assert.throws(()=>findPath({rows:0,cols:3,start:0,goal:1}),RangeError);
  assert.throws(()=>findPath({rows:3,cols:3,start:0,goal:9}),RangeError);
  assert.throws(()=>findPath({rows:3,cols:3,start:0,goal:8,algorithm:'dijkstra'}),RangeError);
});
