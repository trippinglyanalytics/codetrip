import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
test('portfolio content and local navigation', () => {
  for (const value of ['Trippingly Analytics', 'Established 2024', 'pursuing CompTIA Security+', 'Fictional sample records', 'linkedin.com/in/lamarfranktriplett/', 'github.com/trippinglyanalytics', 'id="projects"']) assert.ok(html.includes(value), value);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]));
  for (const link of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(link[1]), link[1]);
  for (const forbidden of ['shipyard4navy', 'trippingly_analytics-workshop2']) assert.ok(!html.includes(forbidden), forbidden);
});
test('brand palette and built assets', () => {
  for (const colour of ['#2f432b', '#dfca9d', '#f6eddd', '#d8e1ce', '#fffdfa']) assert.ok(css.toLowerCase().includes(colour), colour);
  assert.match(css, /font: 1rem\/1\.6 Arial, Helvetica, sans-serif/);
  for (const file of fs.readdirSync('dist', { recursive: true }).filter(f => f.endsWith('.html'))) assert.ok(fs.readFileSync('dist/'+file,'utf8').includes('<meta name="theme-color" content="#2f432b">'), file);
  assert.ok(fs.readFileSync('dist/favicon.svg','utf8').includes('#DFCA9D'));
  for (const file of ['index.html','style.css','script.js']) assert.ok(fs.existsSync('dist/'+file), file);
});

test('every LinkedIn link uses the canonical profile URL', () => {
  const profile = 'https://www.linkedin.com/in/lamarfranktriplett/';
  for (const file of fs.readdirSync('dist', { recursive: true }).filter(f => f.endsWith('.html'))) {
    const links = fs.readFileSync('dist/'+file,'utf8').match(/https?:\/\/[^"\s]*linkedin\.com[^"\s]*/g) || [];
    assert.ok(links.length, file);
    for (const link of links) assert.equal(link, profile, file);
  }
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.ok(data['@graph'].find(x => x['@type'] === 'Person').sameAs.includes(profile));
});

test('all internal project links build and Mad-Libs story escapes markup via text output', async () => {
  const links=[...html.matchAll(/href="(projects\/[^"]+\.html)"/g)].map(x=>x[1]);
  assert.equal(new Set(links).size,20);
  for(const file of links) assert.ok(fs.existsSync('dist/'+file),file);
  const game=await import('../projects/mad-libs.js');
  assert.ok(game.default.story({relative:'Auntie',noun:'friends'}).includes('Dear Auntie'));
  assert.ok(game.default.story({relative:'<b>Hi</b>'}).includes('<b>Hi</b>'));
  const js=fs.readFileSync('projects/mad-libs.js','utf8');assert.ok(js.includes('out.textContent=story(words)') && js.includes('form.reset()') && !js.includes('innerHTML'));
});

test('Magic 8-Ball answers and matching deck',async()=>{const m=await import('../projects/magic-8-ball.js'),g=await import('../projects/matching-game.js');assert.equal(m.default.getAnswer(''),'You need to ask a question!');assert.equal(m.default.getAnswer('Question',()=>0),'As I see it, yes');const deck=g.default.makeDeck();assert.equal(deck.length,12);for(let i=0;i<6;i++)assert.equal(deck.filter(x=>x===i).length,2);});

test('all project cards retain headings',()=>{const cards=[...html.matchAll(/<article class="card[^>]*>[\s\S]*?<\/article>/g)];assert.equal(cards.length,20);for(const c of cards){assert.ok(c[0].includes('<h3>'));assert.ok(c[0].includes('href="projects/'));}});
test('Data Systems quiz filters unique questions and scores answers by topic',async()=>{const {default:bank}=await import('../projects/datasys-bank.js');const {default:quiz}=await import('../projects/datasys-trivia.js');assert.equal(bank.length,35);assert.equal(new Set(bank.map(x=>x.topic)).size,10);assert.equal(new Set(bank.map(x=>x.id)).size,35);for(const q of bank){assert.ok(q.options.some(x=>x[0]===q.answer));}const qs=quiz.selectQuestions(bank,['SQL'],3,()=>0.5);assert.equal(qs.length,3);assert.ok(qs.every(q=>q.topic==='SQL'));assert.equal(new Set(qs.map(q=>q.id)).size,3);const score=quiz.summarize([{q:qs[0],answer:qs[0].answer},{q:qs[1],answer:qs[1].options.find(x=>x[0]!==qs[1].answer)[0]}]);assert.equal(score.correct,1);assert.equal(score.total,2);assert.equal(score.missed.length,1);assert.deepEqual(score.topics.SQL,{total:2,correct:1});});
test('Python fundamentals search comparison finds every target with correct bounds',async()=>{const {default:demo}=await import('../projects/python-fundamentals.js');for(let t=1;t<=100;t++){const {linear,binary}=demo.compare(t);assert.equal(linear.length,t);assert.equal(linear.at(-1),t);assert.equal(binary.at(-1),t);assert.ok(binary.length<=7);}assert.throws(()=>demo.compare(0));assert.throws(()=>demo.compare(101));});
test('SQL demo returns verified synthetic counts, totals, and CTE average',async()=>{const {default:s}=await import('../projects/sql-demo-data.js');assert.equal(new Set(s.customers.map(r=>r[0])).size,4);assert.equal(new Set(s.orders.map(r=>r[0])).size,5);assert.ok(s.orders.every(o=>s.customers.some(c=>c[0]===o[1])));assert.equal(s.orders.reduce((a,r)=>a+r[2],0),600);assert.equal(s.queries[0].rows.reduce((a,r)=>a+r[1],0),5);assert.ok(s.queries[0].rows.some(r=>r[0]==='Coastal Supply'&&r[1]===0));assert.deepEqual(s.queries[1].rows,[['Pacific Market',350]]);assert.deepEqual(s.queries[2].rows,[[1.25]]);});
test('DevOps coursework page includes four stages and accurate scope',()=>{const s=fs.readFileSync('dist/projects/tutorials-devops.html','utf8');for(const name of ['Stage 01','Stage 02','Stage 03','Stage 04','Docker Compose','Cloud Build','Kubernetes','live deployment or automated application test result'])assert.ok(s.includes(name),name);assert.ok(!/BEGIN (?:RSA |OPENSSH )?PRIVATE KEY|DB_PASSWORD=|[0-9]{12}\.dkr\.ecr/.test(s));});
test('Azure Functions demo handles personalized and empty requests without contacting Azure',async()=>{const {default:f}=await import('../projects/azure-functions.js');assert.equal(f.greet('Taylor'),'Hello, Taylor. This HTTP triggered function executed successfully.');assert.ok(f.greet('').includes('Pass a name'));assert.ok(f.greet('<script>').includes('<script>'));const js=fs.readFileSync('projects/azure-functions.js','utf8');assert.ok(js.includes('.textContent=')&&!js.includes('fetch(')&&!js.includes('innerHTML'));});
test('SQL ER diagrams and Nucamp course credentials are included safely',()=>{const s=fs.readFileSync('dist/projects/sql-backend.html','utf8');for(const name of ['erd-user-attributes.svg','erd-author-book-printer.svg','erd-music-relationships.svg']){assert.ok(s.includes('src="'+name+'"'));const svg=fs.readFileSync('dist/projects/'+name,'utf8');assert.ok(svg.includes('<svg')&&svg.includes('<title'));assert.ok(!/<script|foreignObject|<image|onload=|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(svg));}assert.ok(html.includes('March 29, 2026')&&html.includes('March 3, 2026'));assert.ok(s.includes('unfinished query sections'));});
test('About includes the selected personal profile and learning collage',()=>{for(const f of ['lamar-profile.jpg','lamar-portrait.webp','learning-never-ends.webp']){assert.ok(html.includes('projects/'+f));assert.ok(fs.existsSync('dist/projects/'+f));}assert.ok(html.includes('Learning never ends.'));});
test('graduation image is the redacted derivative only',()=>{assert.ok(html.includes('projects/graduation-family-redacted.webp'));assert.ok(html.includes('faces anonymized for privacy'));assert.ok(fs.existsSync('dist/projects/graduation-family-redacted.webp'));assert.ok(!html.includes('被写体.png'));});
test('personal food image is included without family dinner photo',()=>{assert.ok(html.includes('projects/sashimi-personal.webp'));assert.ok(fs.existsSync('dist/projects/sashimi-personal.webp'));assert.ok(!html.includes('IMG_6113'));});
test('selected Canva banner is kept with its credentials in the alternative text',()=>{assert.ok(html.includes('projects/canva-brown-gray-banner.webp')&&html.includes('Lamar Frank Triplett, MPA, MSBA, PMP, Certified Data Analyst'));assert.ok(html.includes('LaMar Triplett, MPA, MSBA, PMP, and Certified Data Analyst'));assert.ok(fs.existsSync('dist/projects/canva-brown-gray-banner.webp'));});

const site = 'https://trippinglyanalytics.com/';
const email = 'lamartriplett@trippinglyanalytics.com';
const projectPages = fs.readdirSync('dist/projects').filter(f => f.endsWith('.html')).map(f => 'projects/' + f);
const publicPages = ['index.html', ...projectPages];
const read = file => fs.readFileSync('dist/' + file, 'utf8');
const urlFor = page => site + (page === 'index.html' ? '' : page);

test('every public page has unique metadata, a canonical URL, and one h1', () => {
  const titles = new Set(), descriptions = new Set();
  for (const page of publicPages) {
    const s = read(page);
    titles.add(s.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.add(s.match(/<meta name="description" content="([^"]+)"/)[1]);
    assert.ok(s.includes(`<link rel="canonical" href="${urlFor(page)}">`), page);
    assert.ok(s.includes(`<meta property="og:url" content="${urlFor(page)}">`), page);
    assert.ok(s.includes(`content="${site}social-preview.png"`), page);
    assert.equal(s.match(/<h1[\s>]/g).length, 1, page);
    assert.ok(s.includes('class="skip" href="#main"') && s.includes('<main id="main">'), page);
  }
  assert.equal(titles.size, publicPages.length);
  assert.equal(descriptions.size, publicPages.length);
});

test('sitemap lists every public page and robots.txt points to it', () => {
  const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual([...urls].sort(), publicPages.map(urlFor).sort());
  assert.ok(read('robots.txt').includes(`Sitemap: ${site}sitemap.xml`));
});

test('local links, assets, and fragments resolve in the build', () => {
  for (const page of [...publicPages, '404.html']) {
    const s = read(page);
    const refs = [...s.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
    for (const set of s.matchAll(/srcset="([^"]+)"/g)) refs.push(...set[1].split(',').map(x => x.trim().split(' ')[0]));
    for (const ref of refs) {
      const url = new URL(ref, page === '404.html' ? site : site + page);
      if (url.origin !== new URL(site).origin) continue;
      const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      assert.ok(fs.existsSync('dist/' + file), `${page} -> ${ref}`);
      if (url.hash) assert.ok(read(file).includes(`id="${url.hash.slice(1)}"`), `${page} -> ${ref}`);
    }
  }
});

test('six featured projects come first and every card has a filter category', () => {
  const cards = [...html.matchAll(/<article class="card[^>]*data-category="([^"]+)"([^>]*)>[\s\S]*?href="projects\/([^"]+)\.html"/g)];
  const featured = cards.filter(c => c[2].includes('data-featured')).map(c => c[3]);
  assert.deepEqual(featured, ['reconciliation', 'dognition', 'ransomware-analysis', 'capstone', 'sql-backend', 'codetrip']);
  assert.deepEqual(cards.slice(0, 6).map(c => c[3]), featured);
  const filters = new Set([...html.matchAll(/data-filter="([^"]+)"/g)].map(m => m[1]));
  const categories = new Set(cards.map(c => c[1]));
  assert.equal(categories.size, 6);
  for (const category of categories) assert.ok(filters.has(category), category);
  assert.equal(filters.size, 8);
});

test('structured data parses and identifies the person and organization', () => {
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const person = graph.find(x => x['@type'] === 'Person');
  assert.equal(person.name, 'LaMar Triplett');
  assert.equal(person.email, email);
  assert.equal(graph.find(x => x['@type'] === 'Organization').name, 'Trippingly Analytics');
});

test('contact details and name are spelled correctly on every page', () => {
  assert.ok(html.includes("Let's discuss your next project.") && html.includes(`<p class="address">${email}</p>`));
  for (const page of [...publicPages, '404.html']) {
    const s = read(page);
    assert.ok(s.includes(`href="mailto:${email}"`), page);
    for (const match of s.matchAll(/mailto:([^"?]+)/g)) assert.equal(match[1], email, page);
    // The legacy repository name keeps its original spelling because it is a working URL.
    const text = s.replaceAll('Mad-Libs-Madness-LamarTriplett', '');
    assert.ok(!/triplet(?!t)/i.test(text), page);
  }
});

test('coursework disclosures and demonstration notices are retained', () => {
  const trivia = read('projects/datasys-trivia.html');
  assert.ok(html.includes('AI-assisted learning project'));
  assert.ok(trivia.includes('AI-assisted learning project') && trivia.includes('original AI-assisted Python terminal project'));
  assert.ok(read('projects/python-fundamentals.html').includes('AI-assisted Data Systems trivia game'));
  assert.ok(read('projects/reconciliation.html').includes('No actual work data, systems, or records are used.'));
  for (const page of ['siem-soar', 'code-verification']) assert.ok(read(`projects/${page}.html`).includes('graduate team'), page);
  assert.ok(read('projects/capstone.html').includes('Co-author'));
});

test('the build contains only public files', () => {
  const files = fs.readdirSync('dist', { recursive: true }).map(String);
  for (const file of files) assert.ok(!/(^|\/)\.|\.(md|mjs|json|ya?ml|conf|env|log)$|Dockerfile|node_modules|tests|scripts/i.test(file), file);
  assert.ok(files.includes('404.html') && read('404.html').includes('noindex'));
});


test('welcome video is responsive, muted, controllable, and included with poster', () => {
  const video = html.match(/<video id="welcome-video"[\s\S]*?<\/video>/)[0];
  for (const attribute of ['preload="none"', 'muted', 'playsinline', 'controls', 'poster="projects/forest-welcome-poster.webp"']) assert.ok(video.includes(attribute), attribute);
  assert.ok(!/\b(?:autoplay|loop)\b/.test(video));
  assert.ok(video.includes('src="projects/forest-welcome.mp4" type="video/mp4"'));
  assert.ok(fs.statSync('dist/projects/forest-welcome.mp4').size < 3_000_000);
  assert.ok(fs.existsSync('dist/projects/forest-welcome-poster.webp'));
  const js = fs.readFileSync('script.js', 'utf8');
  assert.ok(js.includes('prefers-reduced-motion: reduce') && js.includes('saveData') && js.includes('IntersectionObserver'));
});
