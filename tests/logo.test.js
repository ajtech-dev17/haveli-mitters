import test from 'node:test';
import assert from 'node:assert/strict';
import {cutMatte} from '../assets/js/logo.js';
test('Matte removal protects enclosed whites and transparent originals',()=>{
 const data=new Uint8ClampedArray(100).fill(255);
 for(const i of [6,7,8,11,13,16,17,18])data.set([90,40,20,255],4*i);
 assert.equal(cutMatte(data,5,5,'auto'),true);
 assert.equal(data[3],0);
 assert.deepEqual([...data.slice(48,52)],[255,255,255,255]);
 assert.equal(data[27],255);
 assert.equal(cutMatte(data,5,5,'auto'),false);
});
