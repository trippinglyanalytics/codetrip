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
