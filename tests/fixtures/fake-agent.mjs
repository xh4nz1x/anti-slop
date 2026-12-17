// Fake agent for eval-run tests: writes index.html whose layout depends on which skills are installed.
import fs from 'node:fs';
const skills = fs.existsSync('.claude/skills') ? fs.readdirSync('.claude/skills') : [];
const prompt = process.argv[2] || '';
const editorial = skills.length > 0;
fs.writeFileSync('index.html', `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${skills.join(',') || 'none'}</title>
<style>body{margin:0;font:17px/1.5 ${editorial ? 'Georgia,serif' : 'system-ui,sans-serif'}}${editorial ? 'h1{font-size:96px;margin:0;padding:20vh 6vw}' : '.hero{display:grid;grid-template-columns:1fr 1fr;padding:64px}.c{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;padding:64px}'}</style></head>
<body>${editorial ? '<h1>Опасная бритва</h1><ul><li>Стрижка 1 600 ₽</li></ul>' : '<div class="hero"><h1>Barbershop</h1><div></div></div><div class="c"><div>a</div><div>b</div><div>c</div></div>'}<p hidden>${prompt.length}</p></body></html>`);
console.log(JSON.stringify({ ok: true, skills }));
