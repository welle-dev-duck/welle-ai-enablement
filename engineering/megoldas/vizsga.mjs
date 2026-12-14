import test from 'node:test';
import assert from 'node:assert/strict';
import {rendeles} from './rendeles.mjs';
test('száz párhuzamos hívás és ismétlés',async()=>{
  const n={a:0,b:0};
  const run=rendeles(async k=>{n[k]++;if(k==='a'&&n.a===1)throw Error('újra');return k});
  const result=await Promise.allSettled(Array.from({length:100},(_,i)=>run(i%2?'a':'b')));
  result.forEach((v,i)=>assert.equal(v.status,i%2?'rejected':'fulfilled'));
  assert.deepEqual(n,{a:1,b:1});
  assert.deepEqual(await Promise.all([run('a'),run('a'),run('b')]),['a','a','b']);
  assert.deepEqual(n,{a:2,b:1});
});
