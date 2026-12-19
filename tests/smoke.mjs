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
assert.match(els.get('view').innerHTML, /Formation ou liberté/);
assert.match(els.get('view').innerHTML, /Travail \/ Business/);
assert.doesNotMatch(els.get('view').innerHTML, /🎓 CFC/);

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


// Origines/statuts à la création : né suisse, migré adulte permis B, frontalier permis G
vm.runInContext(`
  S=fresh();S.sex='f';S.age0=16;menu=false;render();
  if(!vPick().includes('Né en Suisse de parents étrangers')||!vPick().includes('Frontalier / frontalière (permis G)')) throw new Error('profils origine absents');
  document.getElementById('pnat').value='France';act('origin','suisse_ne');
  if(!S.ch||S.permit!==null||S.origin!=='suisse_ne') throw new Error('profil né suisse incorrect');
  S.m=24;if(!canVoteF()) throw new Error('vote suisse absent');
  S=fresh();S.sex='m';S.age0=25;document.getElementById('pnat').value='Portugal';act('origin','migre_adulte');S.prof={id:'rien'};act('pick','VD');
  if(S.ch||S.permit!=='B'||S.origin!=='migre_adulte'||resYears()!==0||canVoteF()) throw new Error('profil migré B incorrect');
  S.job={f:'log',lvl:0,emp:'Test',sal:4200,since:S.m};if(!srcTax()) throw new Error('impôt à la source B absent');
  S=fresh();S.sex='f';S.age0=25;document.getElementById('pnat').value='France';act('origin','frontalier');S.prof={id:'rien'};act('pick','GE');
  if(S.permit!=='G'||frontCountry()!=='France'||canVoteF()||!voteWho().includes('pas')) throw new Error('profil frontalier G incorrect');
  if(!homeBox().includes('Logement principal en France')) throw new Error('logement frontalier traité comme suisse');
  S.job={f:'log',lvl:0,emp:'Test',sal:5200,since:S.m};S.home=false;S.coloc=false;S.sit=null;S.mom=[];const repF=next();
  if(!repF.lblRent.includes('France')||repF.rent0>=C().rent*.8) throw new Error('loyer frontalier non réduit '+repF.lblRent+' '+repF.rent0);
  if(!srcTax()) throw new Error('impôt à la source G absent');
`, ctx);

// Ancienne sauvegarde sans voie/origine/arnaque : choix sans reset
vm.runInContext(`
  const old2=JSON.parse(localStorage.getItem('fortune-leman-4'));delete old2.path;delete old2.scam;delete old2.origin;delete old2.arrAge;delete old2.front;delete old2.langLvl;
  S=Object.assign(fresh(),old2);S.canton='VD';S.sex='f';S.dream='million';menu=false;render();
  if(!S.origin||scamState().n!==0||!vPaths().includes('Choisis ta voie')) throw new Error('ancienne sauvegarde non normalisée');
  const canton0=S.canton;act('pathgo','libre:emploi');
  if(S.path!=='libre'||S.canton!==canton0) throw new Error('choix de voie ancienne sauvegarde incorrect');
`, ctx);

// Gymnase, ECG -> maturité spécialisée -> HES, arbres et hub
vm.runInContext(`
  S=fresh();S.canton='VD';S.sex='f';S.dream='million';S.acct=true;menu=false;act('pathgo','etudes:form');act('study','gym');
  if(S.path!=='etudes'||!S.study||S.study.k!=='gym'||S.study.n!==3) throw new Error('démarrage gymnase incorrect');
  S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.acct=true;menu=false;act('study','ecg');
  if(S.path!=='ecg'||S.study.k!=='ecg'||S.study.n!==3||!stName(S.study).includes('ECG')) throw new Error('démarrage ECG incorrect');
  graduate(S.study,()=>{});if(!S.dip.ecg) throw new Error('certificat ECG absent');
  act('study','matuspec');if(!S.study||S.study.k!=='matuspec'||S.study.n!==1) throw new Error('maturité spécialisée incorrecte');
  graduate(S.study,()=>{});S.vsub='form';const form=vVie();
  if(!S.dip.matuspec||!form.includes('Arbres de diplômes')||!form.includes('HES en soins infirmiers')||!form.includes('HES en travail social')) throw new Error('ECG -> HES non visible');
  if(!vDipTrees().includes('AFP')||!vDipTrees().includes('Bachelor')||!vDipTrees().includes('Maturité spécialisée')) throw new Error('arbres incomplets');
`, ctx);

// Sans diplôme/business visibles, guide CV conditionnel
vm.runInContext(`
  S=fresh();S.canton='VD';S.sex='f';S.dream='million';S.gd=3;S.path='etudes';menu=false;
  if(!GD[3].ok()) throw new Error('CV encore obligatoire pour gymnase');
  S.path='pro';S.cv=null;if(GD[3].ok()) throw new Error('CV devrait rester demandé en voie pro');
  S.vsub='rev';const rev=vVie();
  if(!rev.includes('Sans diplôme / vie libre')||!rev.includes('Business légal')||!rev.includes('Arnaques et escroqueries')) throw new Error('voies libre/business/illégal non visibles');
`, ctx);

// Arnaque déterministe : conséquence forte
vm.runInContext(`
  S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.acct=true;S.m=24;S.cash=5000;menu=false;
  const r=scamAct('annonces',0);
  if(!r.caught||scamState().n!==1||scamState().victims<1||scamState().heat<=0||!(S.record||S.recJ||S.bills.length)) throw new Error('conséquence arnaque absente');
`, ctx);

// Différences homme/femme au niveau événements, sans fermer les voies
vm.runInContext(`
  const ev=id=>SITS.find(x=>x.id===id);
  S=fresh();S.canton='VD';S.sex='f';S.job={f:'log',lvl:2,emp:'Test',sal:5000,since:0};S.kids=[0];
  if(!ev('vie_femme_reprise').c()||ev('vie_homme_paternite').c()) throw new Error('événement femme incorrect');
  S.sex='m';if(!ev('vie_homme_paternite').c()||ev('vie_femme_reprise').c()) throw new Error('événement homme incorrect');
  S.ch=true;S.m=24;if(!ev('vie_homme_service').c()) throw new Error('événement service homme absent');
  if(!PATHS.every(x=>pathButtons(x.id).length>0)) throw new Error('une voie est fermée');
`, ctx);


// GTA RP Suisse : carrière, sociétés, marques réelles, PME, locaux, famille
vm.runInContext(`
  S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.acct=true;S.m=96;S.cash=500000;S.pro=92;S.dip={cfc:'log'};menu=false;normalizeState();
  const logi=rpLogiApply('culligan',0);
  if(!logi.ok||S.job.emp!=='Culligan'||!/Magasinier-technicien/.test(S.job.tt)) throw new Error('poste Culligan logisticien absent');
  if(!rpLogiPanel().includes('Debrunner Acifer')||!rpLogiPanel().includes('ActiveWhere/SAP')||!rpLogiPanel().includes('CHUV')) throw new Error('catalogue logisticien incomplet');
  S.job={f:'log',lvl:2,emp:'Culligan',sal:4500,since:60,tt:'Magasinier-technicien d’atelier'};S.lastRaise=-99;
  let x=rpCareerAsk(5200,'responsabilites',0);if(x.kind!=='accepted'||S.job.sal!==5200)throw new Error('augmentation acceptée absente');
  S.lastRaise=-99;x=rpCareerAsk(5400,'resultats',.45);if(x.kind!=='counter'||!S.rp.career.offer)throw new Error('contre-proposition absente '+JSON.stringify(x));
  x=rpCareerAccept();if(!x.ok||S.job.sal<=5200)throw new Error('acceptation contre-proposition absente');
  S.lastRaise=-99;x=rpCareerAsk(9000,'anciennete',.99);if(x.kind!=='refused'||!S.rp.career.promise)throw new Error('refus/promesse absents');
  x=rpResignAsk(0);if(x.kind!=='counteroffer')throw new Error('contre-offre démission absente');
  x=rpResignLeave();if(!x.ok||S.job)throw new Error('départ négocié absent');

  S.cash=600000;S.cos=[];S.rp.coId=null;
  const ri=rpCreateCompany('net','Nettoyage Riando','ri',25000).co;
  const sarl=rpCreateCompany('log','Léman Logistique','sarl',80000).co;
  const sa=rpCreateCompany('inf','Léman Tech','sa',150000).co;
  if(S.cos.length!==3||ri.legal!=='ri'||sarl.legal!=='sarl'||sa.legal!=='sa'||!sarl.ide.startsWith('CHE-'))throw new Error('formes juridiques absentes');
  sarl.treasury=90000;const cashBefore=S.cash,div=rpDividend(sarl,10000);
  if(!div.ok||sarl.treasury!==80000||S.cash!==cashBefore+8500)throw new Error('trésorerie/dividende incorrects');
  const staffBefore=sarl.staff.length,saStaff=sa.staff.length,h=rpHire(sarl,'rh');
  if(!h.ok||sarl.staff.length!==staffBefore+1||sa.staff.length!==saStaff||sarl.staff.some(e=>sa.staff.includes(e)))throw new Error('personnels non séparés');
  const app=rpAddApprentice(sarl,'CFC');if(!app.ok)throw new Error('apprenti absent');
  app.app.left=1;app.app.skill=90;const empBefore=sarl.emp;rpApprenticeDone(sarl,app.app,()=>{});
  if(sarl.emp!==empBefore+1||!sarl.staff.some(e=>e.n===app.app.pn))throw new Error('apprenti diplômé non embauché');

  const cul=rpBrandService('culligan',1,sarl.id,0);
  if(!cul.ok||!S.rp.contracts.some(c=>c.partner==='Culligan'&&c.kind==='fournisseur'))throw new Error('fontaine Culligan absente');
  const deb=rpBrandService('debrunner',2,sarl.id,0);
  if(!deb.ok||!S.rp.events.some(e=>/Debrunner Acifer/.test(e.t)))throw new Error('commande Debrunner absente');
  if(!rpSwitchLam('assura').ok||S.rp.lamBrand!=='assura'||S.lam!==.93)throw new Error('changement caisse absent');
  if(!rpSwitchBank('bcv').ok||S.bank!=='bc')throw new Error('changement banque absent');
  const ann=rpBizAnnuaire();
  if(!ann.includes('Culligan')||!ann.includes('Debrunner Acifer')||!ann.includes('Helsana')||ann.includes('AquaLéman')||ann.includes('Migrouille'))throw new Error('annuaire marques incorrect');

  const pme=S.rp.pmes.find(p=>p.state==='active');pme.hiddenDebt=12345;pme.known=false;S.cash=1000000;
  const bought=rpBuyPme(pme.id,rpPmePrice(pme),true,0);
  if(!bought.ok||bought.hidden!==12345||bought.co.debt<12345||bought.co.staff.length<pme.emp)throw new Error('rachat PME/dette cachée incorrect');
  sarl.treasury=500000;const pme2=S.rp.pmes.find(p=>p.state==='active');pme2.known=true;const empMerge=sarl.emp,merge=rpMerge(sarl.id,pme2.id);
  if(!merge.ok||sarl.emp<=empMerge||pme2.state!=='merged')throw new Error('fusion PME absente');

  sarl.treasury=500000;const built=rpSiteAction(sarl,'build');if(!built.ok||built.site.state!=='chantier')throw new Error('construction local absente');
  built.site.state='actif';built.site.left=0;const oldSite={id:'old-site',n:'Ancien dépôt',city:'Lausanne',kind:'own',cap:10,rent:0,value:700000,mort:200000,main:false,state:'actif'};sarl.sites.push(oldSite);
  const mv=rpSiteAction(sarl,'move',built.site.id);if(!mv.ok||!built.site.main)throw new Error('déménagement absent');
  const sold=rpSiteAction(sarl,'sellold');if(!sold.ok||sarl.sites.includes(oldSite))throw new Error('vente ancien local absente');

  S.partner={n:'Test Partenaire',since:0,live:true,mar:false};S.cash=300000;
  if(!rpSetRegime('separation').ok||S.rp.family.regime!=='separation')throw new Error('séparation de biens absente');
  const dv=rpDivorce();if(!dv.ok||S.partner||dv.regime!=='separation')throw new Error('divorce séparation absent');
  S.nat='Portugal';const fb=rpForeignBuy('maison',true);if(!fb.ok||!S.rp.foreign.length)throw new Error('bien pays origine absent');
  rpRep('clients',5);rpRep('banque',-3);
  if(S.rp.rep.clients<=55||S.rp.rep.banque>=55)throw new Error('réputation par cercles absente');

  const oldCo={n:'Ancienne PME',s:'log',city:'Lausanne',emp:3,app:[{t:'CFC',n:'Logisticien',left:12}],mach:1,rep:.8,avg:2000,caAvg:30000,age:24,last:null};
  S.cos=[oldCo];S.rp.coId=null;normalizeState();
  if(!oldCo.id||oldCo.staff.length!==3||!oldCo.sites.length||oldCo.treasury==null||!oldCo.app[0].pn)throw new Error('migration ancienne société absente');
  S.sit=null;S.mom=[];S.job=null;const rep=next();
  if(!rep||S.rp.eco.cycle==null||!S.rp.pmes.length)throw new Error('boucle mensuelle RP absente');
`, ctx);


vm.runInContext(`
  S.tab='biz';['ensemble','societe','personnel','contrats','locaux','marche','annuaire'].forEach(v=>{S.rp.view=v;const h=vBiz();if(h.length<300||!h.includes('Suisse RP'))throw new Error('vue entreprises '+v+' absente')});
  S.tab='immo';if(!vImmo().includes('pays d’origine'))throw new Error('vue immobilier RP absente');
  S.tab='priv';S.psub='moi';if(!vPriv().includes('séparation de biens'))throw new Error('vue famille RP absente');
  S.tab='vie';S.vsub='emploi';S.job={f:'log',lvl:2,emp:'Culligan',sal:4500,since:0,tt:'Magasinier-technicien d’atelier'};if(!vVie().includes('Carrière et négociation'))throw new Error('vue carrière absente');
  render();
`, ctx);

console.log('smoke OK : syntaxe, accueil multi-voies, origines suisse/B/G, ancienne sauvegarde, gymnase, ECG/HES, libre/business, arnaque, homme/femme, rentrée apprentissage, montants, récap, GTA RP Suisse complet');
