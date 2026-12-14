import test from 'node:test';
import assert from 'node:assert/strict';
import {rendeles} from './rendeles.mjs';

for (const [nev,kulcsok,parhuzamos,darab] of [
  ['első', ['a'],false,1], ['ismétlés',['a','a'],false,1],
  ['párhuzamos',Array(10).fill('a'),true,1], ['független',['a','b'],true,2]
]) test(nev,async () => {
  let n=0;
  const run=rendeles(async kulcs=>({kulcs,id:++n}));
  const valasz=[];
  if(parhuzamos) valasz.push(...await Promise.all(kulcsok.map(run)));
  else for(const k of kulcsok) valasz.push(await run(k));
  assert.equal(n,darab);
  assert.deepEqual(valasz.map(x=>x.kulcs),kulcsok);
  assert.equal(new Set(valasz.map(x=>x.id)).size,darab);
});
test('hiba után újra',async ()=>{
  let n=0;
  const run=rendeles(async k=>{if(++n===1)throw Error('átmeneti');return k});
  await assert.rejects(run('a'),/átmeneti/);
  assert.equal(await run('a'),'a');
  assert.equal(n,2);
});
import './vizsga.mjs';
