import test from 'node:test';
import assert from 'node:assert/strict';
import {landmarkStyle} from '../dist/landmark-style.js';
test('mapped landmark names receive distinct procedural typologies',()=>{for(const [name,type] of [['Poste Centrale','civic'],['Musée National','museum'],['Cathédrale Notre-Dame des Victoires','worship'],['Merina Hotel','hotel'],['Amphi 1001','education']]){const style=landmarkStyle({name});assert.equal(style.type,type);assert.ok(style.spacing>0&&style.windowHeight>0&&style.windowWidth>0);}});
test('unnamed and ordinary buildings retain default procedural styles',()=>{assert.equal(landmarkStyle({building:'yes'}),null);assert.equal(landmarkStyle({name:'Maison privée',building:'house'}),null);assert.equal(landmarkStyle(),null);});
