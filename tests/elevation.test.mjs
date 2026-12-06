import test from 'node:test';
import assert from 'node:assert/strict';
import {createElevationSampler} from '../dist/elevation.js';

const grid={
 size:3,
 extent:100,
 minElevation:700,
 grid:[
  [700,710,720],
  [705,715,725],
  [710,720,730]
 ]
};

test('elevation sampler resolves exact grid corners and relative ground height',()=>{
 const elevation=createElevationSampler(grid);
 assert.equal(elevation.groundY(-100,-100),0);
 assert.equal(elevation.groundY(100,-100),20);
 assert.equal(elevation.groundY(0,0),15);
});

test('elevation sampler clamps outside and interpolates terrain',()=>{
 const elevation=createElevationSampler(grid);
 assert.equal(elevation.groundY(-500,-500),0);
 assert.equal(elevation.groundY(50,50),22.5);
 assert.ok(Math.abs(elevation.groundY(0,-100)-10)<1e-9);
});
