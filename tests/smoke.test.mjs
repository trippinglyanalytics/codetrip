import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
test('portfolio content and local navigation', () => {
  for (const value of ['Trippingly Analytics', 'Established 2024', 'pursuing CompTIA Security+', 'Fictional sample records', 'linkedin.com/in/lamarfranktriplett', 'github.com/trippinglyanalytics', 'id="projects"']) assert.ok(html.includes(value), value);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]));
  for (const link of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(link[1]), link[1]);
  for (const forbidden of ['shipyard4navy', 'trippingly_analytics-workshop2']) assert.ok(!html.includes(forbidden), forbidden);
});
test('earth-tone Arial theme and built assets', () => {
  assert.ok(css.includes('font-family:Arial,Helvetica,sans-serif'));
  assert.ok(css.includes('#596641') && css.includes('#f6eddd'));
  for (const file of ['index.html','style.css','script.js']) assert.ok(fs.existsSync('dist/'+file), file);
});

test('all internal project links build and Mad-Libs story escapes markup via text output', async () => {
  const links=[...html.matchAll(/href="(projects\/[^"]+\.html)"/g)].map(x=>x[1]);
  assert.equal(new Set(links).size,15);
  for(const file of links) assert.ok(fs.existsSync('dist/'+file),file);
  const game=await import('../projects/mad-libs.js');
  assert.ok(game.default.story({relative:'Auntie',noun:'friends'}).includes('Dear Auntie'));
  assert.ok(game.default.story({relative:'<b>Hi</b>'}).includes('<b>Hi</b>'));
  const js=fs.readFileSync('projects/mad-libs.js','utf8');assert.ok(js.includes('out.textContent=story(words)') && js.includes('form.reset()') && !js.includes('innerHTML'));
});

test('Magic 8-Ball answers and matching deck',async()=>{const m=await import('../projects/magic-8-ball.js'),g=await import('../projects/matching-game.js');assert.equal(m.default.getAnswer(''),'You need to ask a question!');assert.equal(m.default.getAnswer('Question',()=>0),'As I see it, yes');const deck=g.default.makeDeck();assert.equal(deck.length,12);for(let i=0;i<6;i++)assert.equal(deck.filter(x=>x===i).length,2);});

test('all project cards retain headings',()=>{const cards=[...html.matchAll(/<article class="project"[^>]*>[\s\S]*?<\/article>/g)];assert.equal(cards.length,14);for(const c of cards){assert.ok(c[0].includes('<h3>'));assert.ok(c[0].includes('href="projects/'));}});
