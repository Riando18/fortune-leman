import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.ok(scripts.length >= 2, 'scripts inline introuvables');
const main = scripts.sort((a, b) => b.length - a.length)[0];
new vm.Script(main); // syntaxe JS

const store = new Map();
const el = () => ({
  textContent: '', innerHTML: '', className: '', value: '1', disabled: false, style: {},
  setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} },
  scrollIntoView() {}, select() {}
});
const els = new Map();
const document = {
  getElementById: id => els.get(id) || els.set(id, el()).get(id),
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener() {},
  body: el(),
  documentElement: { setAttribute() {}, removeAttribute() {} }
};
const localStorage = {
  getItem: k => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: k => store.delete(k)
};
const ctx = vm.createContext({
  console, document, localStorage, navigator: {}, location: { href: 'https://riando18.github.io/fortune-leman/' },
  window: { scrollTo() {}, addEventListener() {} },
  setTimeout, clearTimeout, btoa, atob, escape, unescape
});
ctx.window.document = document;
vm.runInContext(main, ctx);

// Chargement initial + menu illustré
assert.match(els.get('view').innerHTML, /Construis ta vie en Suisse/);
assert.match(els.get('view').innerHTML, /CFC/);

// Nouvelle partie minimale, sauvegarde/rechargement via l'état sérialisé
vm.runInContext(`S=fresh();S.canton='VD';S.sex='f';S.name='Test';S.dream='million';S.gd=0;S.acct=false;menu=false;render();save(true);`, ctx);
assert.ok(store.get('fortune-leman-4'), 'sauvegarde absente');
const saved = JSON.parse(store.get('fortune-leman-4'));
assert.equal(saved.v, 4);
assert.equal(saved.recap, null);

// Ancienne sauvegarde sans recap/startM : fusion avec fresh()
vm.runInContext(`const old=JSON.parse(localStorage.getItem('fortune-leman-4'));delete old.recap;S=Object.assign(fresh(),old);render();`, ctx);

// Chronologie apprentissage : signature en novembre => rentrée en août, rien avant
vm.runInContext(`
  S=fresh();S.canton='VD';S.sex='f';S.dream='million';S.acct=true;S.mail.addr='test@example.ch';S.m=3;menu=false;
  startStudy('cfc','log',null,false,'Entreprise Test',appStartM());
  if(!(S.study.startM===12&&stWait(S.study)===9)) throw new Error('rentrée incorrecte '+S.study.startM);
  if(stWage(S.study)!==0||stActive(S.study)) throw new Error('salaire/activité avant rentrée');
  const cash0=S.cash; cieTick(()=>{}); schoolExtra(()=>{});
  if(S.cash!==cash0||S.study.tpa) throw new Error('frais/événement avant rentrée');
  S.m=12; if(!stActive(S.study)||stWage(S.study)<=0) throw new Error('rentrée inactive');
  render();
`, ctx);

// Montants synchronisés + formats FR
vm.runInContext(`
  S.cash=4159;S.wal=0;S.sv=0;S.nw=[500,4009];S.bmH=[500,3900];S.bm=3900;
  if(!chart().includes(money(nw()))) throw new Error('graphique non synchronisé');
  if(money(0.75)!=='CHF 0,75') throw new Error('format CHF '+money(0.75));
  if(pct(-0.005)!=='−0,5 %') throw new Error('format % '+pct(-0.005));
`, ctx);

// Avancement + récapitulatif (flux minimal)
vm.runInContext(`
  S.sit=null;S.mom=[];S.abs2=null;act('year');
  if(!S.recap||S.recap.months<1||S.recap.after!==nw()) throw new Error('récap absent/non synchronisé');
  if(!vRecap().includes('mois ont passé')) throw new Error('récap non rendu');
`, ctx);

console.log('smoke OK : syntaxe, menu, sauvegarde, ancienne sauvegarde, rentrée apprentissage, montants, récap');
