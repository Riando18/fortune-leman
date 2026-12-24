import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
assert.doesNotMatch(html + readme, /\bR[P]\b/, 'mention interdite encore visible');
assert.doesNotMatch(html, /Vrais noms d’entreprises, badges texte originaux, aucun logo officiel\. Parodie : prix, salaires et événements de jeu fictifs, sauf tarifs publics Philippe/, 'description à supprimer encore présente');
assert.match(html, /Vie suisse/);
assert.match(html, /Téléphone/);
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
 if(!(vRecap().includes('mois ont passé')||vRecap().includes('Ce mois-ci'))) throw new Error('récap non rendu');
`, ctx);


// Origines/statuts à la création : né suisse, migré adulte permis B, frontalier permis G
vm.runInContext(`
 S=fresh();S.sex='f';S.age0=16;menu=false;render();
 if(!vPick().includes('Né en Suisse, issu de l’immigration')||!vPick().includes('Frontalier / frontalière (permis G)')) throw new Error('profils origine absents');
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
 if(rev.includes('Choisis ta voie')||!rev.includes('Petits jobs')||!rev.includes('Petits business')) throw new Error('revenus annexes commence encore par le hub des voies'); S.vsub='form'; if(!vVie().includes('Choisis ta voie')) throw new Error('hub des voies absent de Formation');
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


// GTA Suisse : carrière, sociétés, marques réelles, PME, locaux, famille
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
 const staffBeforeOrg=sarl.staff.length,saStaff=sa.staff.length,h=rpHire(sarl,'rh');
 if(!h.ok||sarl.staff.length!==staffBeforeOrg+1||sa.staff.length!==saStaff||sarl.staff.some(e=>sa.staff.includes(e)))throw new Error('personnels non séparés');
 const app=rpAddApprentice(sarl,'CFC');if(!app.ok)throw new Error('apprenti absent');
 app.app.left=1;app.app.skill=90;const empBefore=sarl.emp;rpApprenticeDone(sarl,app.app,()=>{});
 const decApp1=creditNormalize().apprDecisions.find(d=>d.name===app.app.pn);if(!decApp1)throw new Error('décision apprenti diplômé absente');apprenticeDecisionAct(decApp1.id,'engager',0);if(sarl.emp!==empBefore+1||!sarl.staff.some(e=>e.n===app.app.pn))throw new Error('apprenti diplômé non embauché après décision patron');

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
 sarl.treasury=5000000;const pme2=S.rp.pmes.find(p=>p.state==='active');pme2.known=true;const empMerge=sarl.emp,merge=rpMerge(sarl.id,pme2.id);
 if(!merge.ok||sarl.emp<=empMerge||pme2.state!=='merged')throw new Error('fusion PME absente');

 sarl.treasury=500000;const built=rpSiteAction(sarl,'build');if(!built.ok||built.site.state!=='chantier')throw new Error('construction local absente');
 built.site.state='actif';built.site.left=0;const oldSite={id:'old-site',n:'Ancien dépôt',city:'Lausanne',kind:'own',cap:10,rent:0,value:700000,mort:200000,main:false,state:'actif'};sarl.sites.push(oldSite);
 const mv=rpSiteAction(sarl,'move',built.site.id);if(!mv.ok||!built.site.main)throw new Error('déménagement absent');
 const sold=rpSiteAction(sarl,'sellold');if(!sold.ok||sarl.sites.includes(oldSite))throw new Error('vente ancien local absente');

 S.partner={n:'Test Partenaire',since:0,live:true,mar:false};S.cash=300000;
 if(!rpSetRegime('separation',0).ok||S.rp.family.regime!=='separation')throw new Error('séparation de biens absente');
 const dv=rpDivorce();if(!dv.ok||S.partner||dv.regime!=='separation')throw new Error('divorce séparation absent');
 S.nat='Portugal';const fb=rpForeignBuy('maison',true);if(!fb.ok||!S.rp.foreign.length)throw new Error('bien pays origine absent');
 rpRep('clients',5);rpRep('banque',-3);
 if(S.rp.rep.clients<=55||S.rp.rep.banque>=55)throw new Error('réputation par cercles absente');

 const oldCo={n:'Ancienne PME',s:'log',city:'Lausanne',emp:3,app:[{t:'CFC',n:'Logisticien',left:12}],mach:1,rep:.8,avg:2000,caAvg:30000,age:24,last:null};
 S.cos=[oldCo];S.rp.coId=null;normalizeState();
 if(!oldCo.id||oldCo.staff.length!==3||!oldCo.sites.length||oldCo.treasury==null||!oldCo.app[0].pn)throw new Error('migration ancienne société absente');
 S.sit=null;S.mom=[];S.job=null;const rep=next();
 if(!rep||S.rp.eco.cycle==null||!S.rp.pmes.length)throw new Error('boucle mensuelle absente');
`, ctx);


vm.runInContext(`
 S.tab='biz';['ensemble','societe','personnel','contrats','locaux','marche','annuaire'].forEach(v=>{S.rp.view=v;const h=vBiz();if(h.length<300||!h.includes('Vie suisse'))throw new Error('vue entreprises '+v+' absente')});
 S.tab='immo';if(!vImmo().includes('pays d’origine'))throw new Error('vue immobilier absente');
 S.tab='priv';S.psub='moi';if(!vPriv().includes('séparation de biens'))throw new Error('vue famille absente');
 S.tab='vie';S.vsub='emploi';S.job={f:'log',lvl:2,emp:'Culligan',sal:4500,since:0,tt:'Magasinier-technicien d’atelier'};if(!vVie().includes('Carrière et négociation'))throw new Error('vue carrière absente');
 render();
`, ctx);


// Extension Vie suisse : travail, noir, impôts, actifs, permis, sport, sponsoring
vm.runInContext(`{
 S=fresh();S.canton='VD';S.sex='m';S.name='Test';S.dream='million';S.acct=true;S.m=96;S.bd={m:7,d:1};S.cash=5000000;S.pro=90;S.xp=120;menu=false;normalizeState();
 let x=extApplyJob('rolex-prod',0);if(!x.ok||S.job.emp!=='Rolex')throw new Error('job Rolex absent');
 x=extApplyJob('cremo-log',0);if(!x.ok||S.job.emp!=='Cremo'||!/Logisticien/.test(S.job.tt))throw new Error('job Cremo absent');
 x=extApplyJob('polyval-log',0);if(!x.ok||S.job.emp!=='Polyval')throw new Error('job Polyval absent');
 const ff=EXT_JOBS.find(j=>j.sector==='Fast-food'&&!j.app);x=extApplyJob(ff.id,0);if(!x.ok)throw new Error('job fast-food absent');
 x=extFranchise("McDonald's",0);if(!x.ok||x.co.franchise!=="McDonald's")throw new Error('franchise McDonald absente');
 x=extCreateBiz('restaurant','Restaurant Test','sarl',80000);if(!x.ok||x.co.extKind!=='restaurant')throw new Error('création restaurant absente');
 if(!extGigStart('velo').ok)throw new Error('Uber Eats start absent');
 x=extGigWork(.5);if(!x.ok||x.trips<8||x.fees<=0||x.net!==x.gross+x.tips-x.fees)throw new Error('Uber Eats revenu/frais incorrects');
 x=extGigPartner('dark');if(!x.ok||!S.ext.gig.dark)throw new Error('dark kitchen absente');

 const wal0=S.wal;x=extBlackMission('menage',.99);if(!x.ok||x.caught||S.wal<=wal0||S.ext.black.incomeY<=0)throw new Error('revenu non déclaré absent');
 x=extBlackMission('chantier',0);if(!x.caught||!S.ext.debts.length)throw new Error('contrôle travail au noir absent');
 if(!extTaxInstalment(500).ok||S.ext.tax.instalments!==500)throw new Error('acompte impôts absent');
 x=extTaxFile('cache',0);if(!x.ok||x.redress<=0||x.lateFee<=0||!S.ext.tax.history.length)throw new Error('déclaration/redressement/retard absents '+JSON.stringify(x));
 const debt=S.ext.debts[0];x=extDebtOppose(debt.id,0);if(!x.ok||debt.stage!=='opposition_acceptée')throw new Error('opposition absente');
 S.cash=100000;x=extDebtAdvance(debt.id);if(debt.stage!=='saisie')throw new Error('saisie absente');
 x=extDebtAdvance(debt.id);if(debt.stage!=='acte_défaut')throw new Error('acte de défaut absent');
 x=extFine('train',.5);if(!x.ok||!S.ext.fines.length)throw new Error('amende train absente');
 if(!extFinePay(x.fine.id).ok)throw new Error('paiement amende absent');

 const msg=extPhone('Maman','Tu avances ton permis ?',['aide','refus']);
 if(!extPhoneReply(msg.id,'aide').ok||!msg.resolved)throw new Error('réponse téléphone absente');
 const rel0=extNpc('ami').rel;x=extNpcInteract('ami','aider',.5);if(!x.ok||extNpc('ami').rel<=rel0)throw new Error('PNJ relation absente');
 if(!extTravel('Genève','Carouge').ok||S.ext.city!=='Genève')throw new Error('carte voyage absent');
 x=extSocialPost('business',.99);if(!x.ok||x.gain<=0)throw new Error('réseaux sociaux absents');
 const logs=[];extMonthly(t=>logs.push(t),{});if(!S.ext.season||!S.ext.news.length||!S.ext.phone.length)throw new Error('actualité/saison/téléphone mensuels absents');

 S.cash=2000000;x=extBuyAsset('rolex-sub','occasion',.5);if(!x.ok||x.fake)throw new Error('montre occasion absente');
 const watch=x.asset,v0=watch.value;extAssetTick(.1,()=>{});if(watch.value<=v0)throw new Error('variation montre absente');
 if(!extInsureAsset(watch.id).ok||!watch.insured)throw new Error('assurance montre absente');
 x=extSellAsset(watch.id);if(!x.ok||x.proceeds<=0)throw new Error('revente montre absente');
 if(!extCryptoBuy('LEMAN',1000).ok)throw new Error('crypto achat absent');
 S.ext.crypto.px.LEMAN*=1.5;x=extCryptoSell('LEMAN');if(!x.ok||x.gain<=0)throw new Error('crypto revente/gain absent');
 x=extBuyLand('land-fr-build');if(!x.ok)throw new Error('terrain achat absent '+JSON.stringify(x)+' cash '+S.cash+' age '+age()+' infl '+S.infl);
 const land=x.land;x=extLandPermit(land.id,0);if(!x.ok||!land.permit)throw new Error('permis terrain absent');
 x=extLandBuild(land.id);if(!x.ok||!land.built)throw new Error('construction terrain absente');
 x=extSellLand(land.id);if(!x.ok||x.proceeds<=0)throw new Error('revente terrain absente');
}`, ctx);

vm.runInContext(`{
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.acct=true;S.bd={m:7,d:1};S.cash=100000;menu=false;normalizeState();
 S.m=0;if(extAgeMonths()!==192||!extDriveAlerts().some(a=>a.id==='prep16'))throw new Error('alerte permis 16 ans absente');
 if(!extDriveStep('prep',0).ok||!extDriveStep('firstaid',0).ok||!extDriveStep('vision',0).ok)throw new Error('préparation permis absente');
 S.m=6;if(extAgeMonths()!==198||!extDriveAlerts().some(a=>a.id==='sens165')||!extDriveStep('sens',0).ok)throw new Error('sensibilisation 16,5 absente');
 S.m=11;let x=extDriveStep('theory',0);if(!x.ok||x.learnerM!==12||x.expiresM!==36)throw new Error('permis élève 17 ans/24 mois incorrect '+JSON.stringify(x));
 S.m=12;if(!extDriveLessons(10,'philippe').ok||S.pc.les!==10)throw new Error('leçons Philippe absentes');
 if(!extDriveStep('mock',0).ok)throw new Error('examen blanc absent');
 S.m=23;x=extDriveStep('practicalAuto',0);if(x.ok||x.earliest!==24)throw new Error('règle 12 mois non appliquée');
 S.m=24;x=extDriveStep('practicalAuto',0);if(!x.ok||!S.dip.permis||S.ext.drive.twoDue!==36)throw new Error('permis 18 ans/2 phases absent');
 const best=EXT_SCHOOLS.slice().sort((a,b)=>b.rating-a.rating)[0],phil=extSchool('philippe');
 if(best.id!=='philippe'||phil.rating!==5||phil.lesson!==100||phil.pack5!==480||phil.pack10!==950||phil.exam!==250||phil.admin!==100||phil.samaritain!==150||phil.sens!==250||phil.two!==380)throw new Error('Philippe tarifs/note incorrects');
 if(phil.review!=="C'est le meilleur, il est patient, drôle, à l'écoute, pédagogue. Seul point négatif, c'est qu'il supporte l'horrible Real Madrid.")throw new Error('avis Real Madrid non exact');
 if(!extViewDrive().includes('Philippe sur la route')||!extViewDrive().includes('Real Madrid'))throw new Error('vue Philippe absente');
 S.m=72;S.cash=300000;x=extInstructorTrain();if(!x.ok||!S.ext.instructor.trained)throw new Error('formation moniteur absente');
 x=extInstructorWork('philippe');if(!x.ok||S.job.emp!=='Philippe sur la route')throw new Error('travail moniteur absent');
 x=extOpenDrivingSchool('Auto-école Test');if(!x.ok||S.ext.instructor.mode!=='patron'||!S.ext.instructor.car)throw new Error('ouverture auto-école absente');
 if(!extInstructorAction('ads').ok||!extInstructorAction('hire').ok)throw new Error('pub/engagement moniteur absents');
}`, ctx);

vm.runInContext(`{
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.acct=true;S.m=72;S.bd={m:7,d:1};S.cash=1000000;menu=false;normalizeState();
 let x=extSportStart('foot');if(!x.ok||!S.sp)throw new Error('carrière foot absente');
 S.sp.sk=82;x=extSportTrial('FC Lausanne-Sport',0);if(!x.ok||S.sp.club!=='FC Lausanne-Sport')throw new Error('académie foot absente');
 x=extSportContract(0);if(!x.ok||x.pay<=0)throw new Error('contrat pro foot absent');
 x=extSportTransfer('Servette FC',false,0);if(!x.ok||S.sp.club!=='Servette FC'||x.bonus<=0)throw new Error('transfert foot absent');
 x=extSportSponsor('Migros');if(!x.ok||x.monthly<=0)throw new Error('sponsor sportif absent');
 x=extSportInjury(0);if(!x.ok||S.sp.inj<=0)throw new Error('blessure foot absente');
 S.sp.inj=0;x=extSportNational(0);if(!x.ok||S.ext.sport.caps!==1)throw new Error('sélection suisse absente');
 x=extSportRetire('entraineur');if(!x.ok||S.sp||!S.job||S.job.tt!=='Entraîneur')throw new Error('reconversion entraîneur absente');
 x=extSportStart('hockey');if(!x.ok||S.sp.id!=='hockey')throw new Error('carrière hockey absente');
 S.sp.sk=78;x=extSportTrial('Lausanne HC',0);if(!x.ok||S.sp.club!=='Lausanne HC')throw new Error('essai hockey absent');
 x=extSportContract(0);if(!x.ok)throw new Error('contrat hockey absent');
 x=extSportInjury(.5);if(!x.ok||S.sp.inj<=0)throw new Error('blessure hockey absente');
 x=extSportRetire('dirigeant');if(!x.ok||S.job.tt!=='Dirigeant sportif')throw new Error('reconversion hockey absente');

 S.cos=[];x=extCreateBiz('magasin','Léman Sport Store','sarl',120000);if(!x.ok)throw new Error('société sponsoring absente');
 const co=x.co;co.treasury=500000;co.rep=.7;
 x=extCompanySponsor(co.id,'FC Lausanne-Sport','maillot',true,0);
 if(!x.ok||x.monthly<=0||!S.ext.sponsorships.length)throw new Error('sponsoring maillot absent');
 const contract=x.contract,treasury0=co.treasury,rep0=co.rep;
 extSponsorMonthly(()=>{},.5);
 if(contract.left!==23||co.treasury===treasury0||co.rep<=rep0)throw new Error('effets mensuels sponsoring absents');
 if(!extSponsorAction(contract.id,'activation',0).ok)throw new Error('activation sponsoring absente');
 x=extSponsorAction(contract.id,'renouveler',0);if(!x.ok||contract.renewals!==1)throw new Error('renouvellement sponsoring absent');
 x=extSponsorAction(contract.id,'rupture',0);if(!x.ok||S.ext.sponsorships.length)throw new Error('rupture sponsoring absente');
 if(!extViewSponsor().includes('Naming stade'))throw new Error('vue sponsoring absente');

 ['phone','map','work','admin','assets','drive','sport','sponsor'].forEach(v=>{S.ext.view=v;const h=vExt();if(h.length<500||!h.includes('Vie suisse'))throw new Error('vue extension '+v+' absente')});
 S.tab='suisse';render();if(!vExt().includes('Vie suisse'))throw new Error('onglet Vie suisse non rendu');
 const old3=JSON.parse(JSON.stringify(S));delete old3.ext;S=Object.assign(fresh(),old3);normalizeState();
 if(!S.ext||!S.ext.phone||!S.ext.drive)throw new Error('ancienne sauvegarde extension non normalisée');
}`, ctx);

// Audit 2026-12-19 : vues propres, sauvegarde corrompue, desktop, navigateur, filet anti-spirale
assert.match(html, /@media\(min-width:1200px\)/);
assert.match(html, /--pagew:min\(1400px,calc\(100vw - 48px\)\)/);
assert.match(html, /\.wrap,#nav,\.bar div\.in\{max-width:var\(--pagew\)\}/);
assert.doesNotMatch(html, /Simulation gratuite|jeu gratuit|hébergé gratuitement/);
assert.match(html, /og:image:width" content="512"/);
vm.runInContext(`
 S=fresh();S.canton='VD';S.sex='f';S.name='Audit';S.dream='million';S.acct=true;S.mail.addr='audit@example.ch';S.m=24;S.cash=100000;S.job={f:'log',lvl:2,emp:'Culligan',sal:4500,since:0,tt:'Magasinier-technicien d’atelier'};menu=false;normalizeState();genOffers();
 const clean=(label,h)=>{if(/undefined|NaN|\\[object/.test(h))throw new Error('vue sale '+label+' : '+(h.match(/.{0,60}(undefined|NaN|\\[object).{0,60}/)||[])[0])};
 TABS.forEach(t=>{S.tab=t[0];render();clean(t[0],document.getElementById('view').innerHTML)});
 S.tab='vie';VSUB.forEach(v=>{S.vsub=v[0];render();clean('vie/'+v[0],document.getElementById('view').innerHTML)});
 S.tab='suisse';['phone','map','work','admin','assets','drive','sport','sponsor'].forEach(v=>{S.ext.view=v;clean('suisse/'+v,vExt())});
 S.tab='biz';['ensemble','societe','personnel','contrats','locaux','marche','annuaire'].forEach(v=>{S.rp.view=v;clean('biz/'+v,vBiz())});
 if(money(5.2)!=='CHF 5'||money(-54.4)!=='−CHF 54'||money(60.6)!=='CHF 61'||money(.75)!=='CHF 0,75')throw new Error('formats CHF cassés');
 S.recap={from:'janvier',to:'février',months:1,total:-120,before:1000,after:1030,mail:0,events:[]};
 if(!vRecap().includes('valorisations +CHF 150'))throw new Error('récap flux/valorisation incohérent');
 S.cash='abc';S.wal=null;S.owe='x';S.infl=0;S.px={SMI:'abc'};S.hold={SMI:null};normalizeState();
 if(!Number.isFinite(nw())||!Number.isFinite(S.cash)||S.infl!==1)throw new Error('sauvegarde corrompue non réparée');
`, ctx);
vm.runInContext(`
 S=fresh();menu=false;document.getElementById('pname').value='Test';document.getElementById('page').value='16';document.getElementById('pbd').value='31';document.getElementById('pbm').value='1';
 if(act('sex','f')!==false||S.sex)throw new Error('31 février accepté');
 document.getElementById('pbd').value='29';act('sex','f');if(S.sex!=='f'||S.bd.d!==29||S.bd.m!==1)throw new Error('29 février refusé');
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=0;S.cash=100;menu=true;armed='mnew';
 const menuHtml=vMenu();if(!menuHtml.includes('Annuler')||!menuHtml.includes('sauvegarde automatique'))throw new Error('menu annuler/autosave absent');
 armed=false;menu=false;normalizeState();S.ext.news=[{m:0,t:'Test actu'}];S.ext.trophies={mission_permis16:0};S.ext.missions[0].prog=806.009;
 const extHtml=vExt();if(extHtml.includes('undefined')||extHtml.includes('mission_permis16')||extHtml.includes('806.009'))throw new Error('téléphone/trophée/mission bruts');
 const before=S.ext.phone.length;extPhone('Permis de conduire','Même alerte');extPhone('Permis de conduire','Même alerte');
 if(S.ext.phone.length!==before+1)throw new Error('notification permis dupliquée');
 const ach0=S.achNew||0;extTrophy('audit_test','Audit');if((S.achNew||0)!==ach0)throw new Error('badge succès extension incohérent');
 S.m=108;S.ext.view='work';const work=vExt();if(!work.includes('disabled')||!work.includes('Il faut CHF'))throw new Error('actions extension impossibles non grisées');
 S.ext.view='drive';const drive=vExt();if(!drive.includes('Permis d’élève requis'))throw new Error('permis Vie suisse activé trop tôt');
 S.sp={id:'foot',t:0,lvl:0,sk:8,inj:0,club:null};S.ext.view='sport';const sport=vExt();
 if(!sport.includes('Contrat pro ou semi-pro requis')||!sport.includes('Niveau 68/100 requis'))throw new Error('sport 5e ligue trop ouvert');
`, ctx);
vm.runInContext(`
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.acct=true;S.m=120;S.cash=100;S.owe=40720;S.pours=60;S.idle=156;menu=false;normalizeState();
 if(!rescueNeeded()||!vHelp().includes('Plan de sortie'))throw new Error('plan de sortie absent');
 act('helprescue','debt');if(S.owe>=40720||S.pours!==30)throw new Error('plan de dettes inefficace');
 act('helprescue','job');if(!S.job||S.job.tmp!==6)throw new Error('emploi insertion absent');
 S.job=null;S.cash=100;act('helprescue','soc');if(!S.soc)throw new Error('aide sociale express absente');
 S.soc=false;act('helprescue','orp');if(!S.offers.length||S.vsub!=='emploi')throw new Error('ORP express absent');
 S.imF={c:'all',t:'all',n:18};const im=vImmo();if(!im.includes('Afficher plus de biens'))throw new Error('immobilier afficher plus absent');
 const loi=vLoisirs();if(!loi.includes('Rechercher un abonnement')||!loi.includes('Afficher plus'))throw new Error('loisirs filtre/afficher plus absents');
 S.tab='vie';S.vsub='form';const formAudit=vVie();if(!formAudit.includes('Rechercher une formation'))throw new Error('formation filtre absent');
`, ctx);


// Petits business + comptes épargne par objectifs
vm.runInContext(`{
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.acct=true;S.m=96;S.bd={m:7,d:1};S.cash=3000;S.sv=12345;delete S.svPockets;menu=false;normalizeState();
 if(S.svPockets.reserve.bal!==12345||S.sv!==12345)throw new Error('migration épargne ancienne sauvegarde absente');
 let r=svTransfer('impots',500,'in');if(!r.ok||S.cash!==2500||S.svPockets.impots.bal!==500||S.sv!==12845)throw new Error('versement poche impôts incorrect');
 r=svTransfer('impots',100,'out');if(!r.ok||S.cash!==2600||S.svPockets.impots.bal!==400||S.svW.a!==100)throw new Error('retrait poche incorrect');
 r=svTransfer('voiture',5000,'in');if(r.ok||S.cash!==2600||S.svPockets.voiture.bal!==0)throw new Error('transfert fonds insuffisants accepté');
 r=svTransfer('reserve','all','out');if(!r.ok||r.amt!==12345||S.svPockets.reserve.bal!==0||S.cash!==14945)throw new Error('retrait tout poche incorrect');
 if(!svRename('Permis et première voiture').ok||S.svPockets.libre.name!=='Permis et première voiture')throw new Error('renommage objectif libre absent');
 S.cash=5000;S.svPockets.business.bal=2000;S.svPockets.reserve.bal=1000;syncSavings();
 if(!svSetAuto('business',500).ok)throw new Error('auto-virement non réglé');
 const svBefore=S.sv,monthly=svMonthly(()=>{});
 if(monthly.interest<=0||monthly.moved!==500||S.cash!==4500||S.svPockets.business.bal<=2500||S.sv<=svBefore+500)throw new Error('intérêts/auto-virement mensuels incorrects '+JSON.stringify(monthly));
 if(!S.svHist.some(x=>/Virement automatique/.test(x.t))||!S.svHist.some(x=>/Intérêts/.test(x.t)))throw new Error('historique épargne absent');

 S.cash=100;S.svW=null;const cash0=S.cash,biz0=S.svPockets.business.bal;
 r=husLaunch('ia_pme','savings');if(!r.ok||S.cash!==cash0||S.svPockets.business.bal!==biz0-1200||!S.hus.ia_pme)throw new Error('lancement petit business depuis épargne incorrect '+JSON.stringify(r));
 r=husLaunch('food_popup','savings');if(r.ok||S.hus.food_popup)throw new Error('business épargne insuffisante accepté');
 r=husLaunch('nettoyage','cash');if(r.ok||S.hus.nettoyage)throw new Error('business courant insuffisant accepté');
 const up=husUpgradeCost(by(HUS,'ia_pme'),S.hus.ia_pme);r=husUpgrade('ia_pme','savings');
 if(!r.ok||S.hus.ia_pme.lvl!==2||S.svPockets.business.bal!==biz0-1200-up)throw new Error('agrandissement depuis épargne incorrect');
 S.hus.ia_pme.m=6;S.hus.ia_pme.last=700;const sell=husSellValue(by(HUS,'ia_pme'),S.hus.ia_pme);r=husClose('ia_pme',true);
 if(!r.ok||r.gain!==sell||S.cash!==cash0+sell||S.hus.ia_pme)throw new Error('vente petit business incorrecte');
 ['ia_pme','nettoyage','aide_demenagement','jardinage','velo_repair','sneakers_cartes','photo','coaching','location_outils','food_popup'].forEach(id=>{if(!by(HUS,id))throw new Error('petit business absent '+id)});
 S.husQ='commerces';S.husCat='tous';S.tab='vie';S.vsub='rev';let h=vVie();
 if(!h.includes('Aide IA aux commerces')||h.includes('Food pop-up')||/undefined|NaN|\\[object/.test(h))throw new Error('recherche petits business incorrecte');
 S.husQ='';S.husCat='Restauration';h=vVie();if(!h.includes('Food pop-up')||h.includes('Aide IA aux commerces'))throw new Error('filtre petits business incorrect');
 h=vAccts();if(!h.includes('Comptes épargne par objectifs')||!h.includes('Poche')&&!h.includes('poche épargne')||!h.includes('Derniers mouvements')||/undefined|NaN|\\[object/.test(h))throw new Error('vue comptes épargne incorrecte');
 if(S.sv!==SV_POCKETS.reduce((t,d)=>t+S.svPockets[d.id].bal,0)||!Number.isFinite(nw()))throw new Error('total épargne/net worth incohérent');

 S.job={f:'log',lvl:2,emp:'Culligan',sal:4500,since:0,tt:'Magasinier-technicien d’atelier'};S.cash=20000;S.sit=null;S.mom=[];
 if(!husLaunch('nettoyage','cash').ok)throw new Error('simulation business lancement absent');
 for(let i=0;i<12;i++){S.sit=null;S.mom=[];next();if(!Number.isFinite(S.cash)||!Number.isFinite(S.sv)||!Number.isFinite(nw()))throw new Error('simulation épargne/business NaN mois '+i)}
 if(S.sv!==SV_POCKETS.reduce((t,d)=>t+S.svPockets[d.id].bal,0))throw new Error('simulation total poches incohérent');
}`,ctx);



// Desktop modules + tutoriel débutant + Guide/recherche + agences
assert.match(html, /id="sidebar"/);
assert.match(html, /id="top-find"/);
assert.match(html, /id="crumb"/);
assert.match(html, /@media\(min-width:1100px\)/);
assert.match(html, /@media\(min-width:1600px\)/);
assert.match(html, /max-width:1760px/);
assert.match(html, /--accent:#63359b/);
assert.match(html, /--lake:#087f8c/);
assert.doesNotMatch(html, /jeu gratuit|simulation gratuite/i);
vm.runInContext(`{
 const clean2=(label,h)=>{if(/undefined|NaN|\\[object/.test(h))throw new Error('vue sale '+label+' : '+(h.match(/.{0,60}(undefined|NaN|\\[object).{0,60}/)||[])[0])};
 // Tutoriel avant partie, navigation, pause/reprise/skip/relance sans effacer
 S=fresh();menu=true;render();
 if(!document.getElementById('view').innerHTML.includes('Comment jouer · Tutoriel débutant'))throw new Error('bouton tutoriel menu absent');
 const cashTut=S.cash;act('help');if(S.tut!==0||menu)throw new Error('tutoriel avant partie non ouvert');
 let h=vTut();clean2('tutoriel',h);if(!h.includes('étape 1 sur '+TUT.length)||!h.includes('M’y emmener')&&!h.includes('Commencer la création'))throw new Error('carte tutoriel incomplète');
 act('tnext');if(S.tut!==1)throw new Error('tutoriel suivant absent');act('tprev');if(S.tut!==0)throw new Error('tutoriel précédent absent');
 act('tpause');if(S.tut!==-1||!S.tutPaused)throw new Error('tutoriel pause absente');act('tresume');if(S.tut!==0||S.tutPaused)throw new Error('tutoriel reprise absente');
 act('tskip');if(S.tut!==-1||S.tutDone!==1)throw new Error('tutoriel skip absent');act('help');if(S.tut!==0||S.cash!==cashTut)throw new Error('relance tutoriel efface ou échoue');
 if(TUT.length<20)throw new Error('tutoriel trop court');
 const tabIds=TABS.map(x=>x[0]),vsubIds=VSUB.map(x=>x[0]),extIds=['phone','map','work','admin','assets','drive','sport','sponsor'],rpViews=['ensemble','agences','societe','personnel','contrats','locaux','marche','annuaire'];
 TUT.forEach((t,i)=>{if(!tabIds.includes(t.tab))throw new Error('destination tutoriel invalide '+i+' '+t.tab);if(t.vsub&&!vsubIds.includes(t.vsub))throw new Error('vsub tutoriel invalide '+i);if(t.ext&&!extIds.includes(t.ext))throw new Error('ext tutoriel invalide '+i);if(t.rpview&&!rpViews.includes(t.rpview))throw new Error('rpview tutoriel invalide '+i);if(!t.h||!t.p||!t.do||!t.dest)throw new Error('étape tutoriel incomplète '+i)});
 const tutText=TUT.map(t=>t.h+' '+t.p+' '+t.do).join(' ');
 ['modules','origine','Mois suivant','alertes','Prochaine étape','compte courant','poches','virement automatique','CV','candidatures','Petits business','chiffre d’affaires','agence','Vie suisse','Philippe','sponsoring','poursuites','crypto','sauvegarde','Recherche'].forEach(x=>{if(!tutText.includes(x))throw new Error('sujet tutoriel absent '+x)});

 // Ancienne sauvegarde : tutoriel terminé déduit, agence inférée, pas de réouverture
 const oldTut=JSON.parse(JSON.stringify(S));oldTut.canton='VD';oldTut.sex='f';oldTut.dream='million';delete oldTut.tut;delete oldTut.tutStep;delete oldTut.tutDone;delete oldTut.tutPaused;delete oldTut.agencyJoin;
 oldTut.cos=[{n:'Studio Ancien',s:'agmkt',city:'Lausanne',emp:2,app:[],mach:0,rep:.8,avg:1000,caAvg:9000,age:12,legal:'sarl',capital:30000,treasury:20000}];
 S=Object.assign(fresh(),oldTut);menu=false;normalizeState();render();
 if(S.tut!==-1||S.tutDone!==1)throw new Error('ancienne sauvegarde rouvre le tutoriel');
 if(!S.cos[0].agency||S.cos[0].agency.kind!=='marketing')throw new Error('ancienne agence non inférée');
 if(!Number.isFinite(nw()))throw new Error('ancienne sauvegarde agence NaN');

 // Desktop modules, raccourcis débutant, breadcrumb, recherche globale
 h=vSidebar();clean2('sidebar',h);
 ['Carrière','Vie suisse','Business','Argent','Agences','Immobilier','Bourse','Crypto','Vie privée','Messagerie','Guide','Recherche','Réglages','Épargne','Permis','Impôts'].forEach(x=>{if(!h.includes(x))throw new Error('module/raccourci absent '+x)});
 moduleGo('biz:agences');if(S.tab!=='biz'||rpNormalize().view!=='agences')throw new Error('module agences incorrect');
 moduleGo('ext:drive');if(S.tab!=='suisse'||extNormalize().view!=='drive')throw new Error('module permis incorrect');
 moduleGo('vsub:rev');if(S.tab!=='vie'||S.vsub!=='rev')throw new Error('module petit business incorrect');
 moduleGo('tab:banque');if(S.tab!=='banque')throw new Error('module banque incorrect');
 h=vCrumb();clean2('crumb',h);if(!h.includes('Argent')||!h.includes('Banque'))throw new Error('fil Ariane incorrect '+h);
 document.getElementById('top-find').value='agence';act('findtop');if(S.tab!=='find'||S.fq!=='agence')throw new Error('recherche globale desktop incorrecte');

 // Guide débutant + recherche tutoriel/business/épargne/Vie suisse/agences
 h=vGuideTab();clean2('guide',h);
 ['Débutants : ne pas être perdu','Je suis perdu','Je n’ai pas d’argent','Je ne trouve pas de travail','Lancer un petit business','Épargner sans me perdre','Monter ou intégrer une agence','Petits business : lancer avec son épargne','Comptes épargne par objectifs','Agences : monter ou intégrer','Vie suisse : téléphone','Permis : Philippe','Impôts, poursuites et amendes','Recherche, guide, missions'].forEach(x=>{if(!h.includes(x))throw new Error('guide absent '+x)});
 [['tutoriel','Tutoriel débutant'],['petit business','Petits business'],['épargne','Comptes épargne'],['vie suisse','Vie suisse'],['agence','Agences : créer ou intégrer']].forEach(([q,label])=>{S.fq=q;const fh=vFind();clean2('find '+q,fh);if(!fh.includes(label))throw new Error('recherche absente '+q+' -> '+label)});
 findAct('findgo','bizview:agences|Agences');if(S.tab!=='biz'||rpNormalize().view!=='agences')throw new Error('recherche agence destination incorrecte');

 // Agences : fonds insuffisants sans prélèvement, création, gestion, mandat, niveau, branche
 S=fresh();S.canton='VD';S.sex='f';S.dream='million';S.m=60;S.bizAcct=true;S.acct=true;S.cash=1000;menu=false;normalizeState();
 let r=agencyCreate('marketing','Studio Test','sarl',35000);
 if(r.ok||S.cash!==1000||S.cos.length!==0)throw new Error('création agence fonds insuffisants prélève ou réussit');
 S.cash=220000;r=agencyCreate('marketing','Studio Léman IA','sarl',35000);
 if(!r.ok||!r.co.agency||r.co.agency.kind!=='marketing'||agencyClients(r.co)<2)throw new Error('création agence incorrecte '+JSON.stringify(r));
 const co=r.co;h=rpBizAgences();clean2('hub agences',h);
 ['Agences : créer ou intégrer','Créer ma propre agence','Intégrer une agence comme employé','Partenaire / franchisé','Signer un mandat','Gérer mon agence','Chiffre d’affaires','Trésorerie','Prospecter des clients','Adecco','Manpower','Randstad','Interiman','Migros','La Poste'].forEach(x=>{if(!h.includes(x))throw new Error('hub agence absent '+x)});
 const clients0=agencyClients(co);r=agencyProspect(co,0);if(!r.ok||agencyClients(co)!==clients0+1)throw new Error('prospection agence incorrecte '+JSON.stringify(r));
 co.agency.prospectM=0;const contracts0=rpNormalize().contracts.length;r=agencyMandate('client');if(!r.ok||rpNormalize().contracts.length!==contracts0+1)throw new Error('mandat client agence incorrect');
 S.props.p1.n=1;r=agencyMandate('immo');if(!r.ok||!IM().ag)throw new Error('mandat gérance incorrect');
 while(co.staff.length<3)rpHire(co,'vente');co.age=24;co.treasury=120000;r=agencyLevelUp(co);if(!r.ok||co.agency.level!==2)throw new Error('niveau agence incorrect '+JSON.stringify(r));
 const sites0=co.sites.length;r=agencyBranch(co);if(!r.ok||co.agency.branches!==2||co.sites.length!==sites0+1)throw new Error('branche agence incorrecte '+JSON.stringify(r));
 if(!Number.isFinite(dem(co))||dem(co)<=0)throw new Error('demande agence NaN');

 // Intégrer comme employé : salaire, commission, progression
 S.job=null;S.study=null;S.ind=null;S.dip={cfc:'com'};S.xp=36;r=agencyJoin('adecco',0);
 if(!r.ok||!S.job||S.job.emp!=='Adecco'||!S.agencyJoin)throw new Error('intégration employé agence incorrecte '+JSON.stringify(r));
 const cashJoin=S.cash;agencyMonthly(()=>{},{});if(!(S.cash>cashJoin)||!(S.agencyJoin.totalCom>0))throw new Error('commission agence absente');
 S.agencyJoin.since=S.m-12;const sal0=S.job.sal;agencyMonthly(()=>{},{});if(S.agencyJoin.level!==2||S.job.sal<=sal0)throw new Error('progression agence employé absente');

 // Partenaire local + franchise marque + fonds insuffisants + vente
 S.job=null;S.agencyJoin=null;S.cash=320000;const cos0=S.cos.length;r=agencyPartner('voyage','Voyages Test Léman',0);
 if(!r.ok||!r.co.agency.partner||!r.co.agency.franchise)throw new Error('partenaire agence incorrect '+JSON.stringify(r));
 if(!rpNormalize().contracts.some(c=>c.coId===r.co.id&&c.kind==='fournisseur'&&/Redevance/.test(c.label)))throw new Error('redevance partenaire absente');
 const partnerCo=r.co;S.cash=320000;r=rpFranchise('poste');if(!r.ok||!r.co.agency||r.co.agency.franchise!=='poste')throw new Error('franchise agence locale incorrecte '+JSON.stringify(r));
 S.cash=10;const cos1=S.cos.length;r=rpFranchise('migros');if(r.ok||S.cos.length!==cos1||S.cash!==10)throw new Error('franchise fonds insuffisants prélève ou réussit');
 S.cash=1000;const cashSell=S.cash;r=agencySell(partnerCo);if(!r.ok||S.cos.includes(partnerCo)||S.cash<=cashSell)throw new Error('vente agence incorrecte '+JSON.stringify(r));
 h=rpBizAgences();clean2('hub agences final',h);
 if(!Number.isFinite(nw())||!Number.isFinite(S.cash))throw new Error('état agences NaN');
}`,ctx);


// Manager / talents + marques + déplacements + malhonnête + vie réelle + paris
vm.runInContext(`{ const clean2=(n,x)=>{if(/undefined|NaN/.test(String(x)))throw new Error(n+' contient undefined/NaN')}; // bloc isolé
 // Ancienne sauvegarde sans champs manager/vie/paris
 S=fresh();S.canton='VD';S.sex='f';S.dream='million';S.m=72;S.bizAcct=true;S.acct=true;S.cash=300000;menu=false;
 const oldSave=JSON.parse(JSON.stringify(S));delete oldSave.mgr;delete oldSave.vie;delete oldSave.gam;delete oldSave.bfx;
 S=Object.assign(fresh(),oldSave);normalizeState();render();
 if(!S.mgr||!S.vie||!Number.isFinite(nw()))throw new Error('ancienne sauvegarde manager/vie NaN');
 let mh=rpBizManager();clean2('manager vide',mh);
 ['Manager / Agence de talents','Créer votre agence de management','Talents','Marques & collaborations','Déplacements','Finances','Réputation'].forEach(x=>{if(!mh.includes(x))throw new Error('manager absent '+x)});
 // Création + prospects des 4 univers
 let mr=mgrCreate('Léman Talent Management','sarl',60000,'tous');
 if(!mr.ok||!mgrCo()||mgrNormalize().prospects.length<4)throw new Error('création manager incorrecte '+JSON.stringify(mr));
 const cats=new Set(mgrNormalize().prospects.map(t=>t.cat));
 ['music','sport','creator','streamer'].forEach(k=>{if(!cats.has(k))throw new Error('catégorie talent absente '+k)});
 const p0=mgrNormalize().prospects[0];
 if(!p0.platform||!p0.niche||!(p0.audience>0)||!(p0.views>0))throw new Error('talent réaliste incomplet');
 // Refus de prospect + négociation refusée/contre-proposition + signature
 mr=mgrRefuseProspect(mgrNormalize().prospects[mgrNormalize().prospects.length-1].id);
 if(!mr.ok)throw new Error('refus prospect incorrect');
 const hard=mgrNormalize().prospects[0];
 mr=mgrNegotiate(hard.id,{dur:60,com:.40,excl:'totale',advance:0,services:'base',exit:'dure'},0.99);
 if(mr.ok||hard.status==='signe')throw new Error('négociation abusive acceptée');
 const t1=mgrNormalize().prospects[0];
 mr=mgrNegotiate(t1.id,{dur:24,com:.12,excl:'partielle',advance:2000,services:'premium',exit:'souple'},0);
 if(!mr.ok||t1.status!=='signe'||!t1.contract)throw new Error('signature talent incorrecte '+JSON.stringify(mr));
 // Deuxième talent via contre-proposition acceptée
 const t2=mgrNormalize().prospects[0];
 mr=mgrNegotiate(t2.id,{dur:36,com:.30,excl:'totale',advance:0,services:'base',exit:'dure'},0.55);
 if(t2.counter){mr=mgrAcceptCounter(t2.id);if(!mr.ok||t2.status!=='signe')throw new Error('contre-proposition non signée')}
 // Prospection mensuelle + investissement / retrait / budgets
 mr=mgrScout('creator');if(!mr.ok)throw new Error('prospection manager incorrecte '+JSON.stringify(mr));
 const cash0=S.cash;mr=mgrInvest(10000);if(!mr.ok||S.cash!==cash0-10000)throw new Error('investissement manager incorrect');
 mr=mgrWithdraw(3000);if(!mr.ok||S.cash!==cash0-7000)throw new Error('retrait manager incorrect');
 mr=mgrBudgetSet('marketing',4000);if(!mr.ok||mgrNormalize().budget.marketing!==4000)throw new Error('budget manager incorrect');
 // Marques : offre, négociation cachet, signature, exclusivité bloquante
 mgrCo().treasury+=250000;let o=mgrMakeOffer(t1);if(!o)throw new Error('offre marque absente');
 const fee0=o.fee;mr=mgrOfferNegotiate(o.id,'cachet',0);
 if(!mr.ok||o.fee<=fee0)throw new Error('négociation cachet incorrecte');
 o.excl='totale';mr=mgrOfferNegotiate(o.id,'signer',0);
 if(!mr.ok||!mgrNormalize().collabs.some(c=>c.id===o.id&&c.state==='actif'))throw new Error('signature collaboration incorrecte '+JSON.stringify(mr));
 const o2=mgrMakeOffer(t1);o2.sector=o.sector;o2.excl='totale';
 mr=mgrOfferNegotiate(o2.id,'signer',0);
 if(mr.ok||!/Exclusivité bloquante/.test(mr.text))throw new Error('exclusivité bloquante non respectée');
 mr=mgrOfferNegotiate(o2.id,'refuser');if(!mr.ok)throw new Error('refus offre incorrect');
 // Déplacements : confort, visa, annulation
 let tr=mgrMakeTrip(t1,1);if(!tr||!(tr.cost>0))throw new Error('déplacement absent');
 tr.visa=300;tr.visaDone=false;mr=mgrTripAct(tr.id,'visa');if(!mr.ok||!tr.visaDone)throw new Error('visa déplacement incorrect');
 mr=mgrTripAct(tr.id,'premium');if(!mr.ok||tr.comfort!=='premium')throw new Error('confort déplacement incorrect');
 const tr2=mgrMakeTrip(t1,2);mgrCo().treasury+=50000;mr=mgrTripAct(tr2.id,'annuler');if(!mr.ok||tr2.state!=='annule')throw new Error('annulation déplacement incorrecte');
 // Revenus / OP / perte possible sur plusieurs mois
 const tre0=mgrCo().treasury;for(let i=0;i<6;i++){S.m++;mgrMonthly(()=>{},{});vieMonthly(()=>{},{});}
 if(!mgrNormalize().last||!Number.isFinite(mgrNormalize().last.pr)||!Number.isFinite(mgrCo().treasury))throw new Error('mensuel manager NaN');
 if(!(mgrNormalize().totalCom>0))throw new Error('commissions manager absentes');
 // Malhonnête : gain immédiat puis découverte forcée avec conséquences
 mgrCo().treasury+=100000;t1.status='signe';t1.base=Math.max(t1.base||0,10000);t1.lastGross=Math.max(t1.lastGross||0,10000);const tre1=mgrCo().treasury;mr=mgrCheat('commission_cachee',t1.id);
 if(!mr.ok||!(mr.gain>0)||mgrCo().treasury<=tre1)throw new Error('gain malhonnête absent');
 const sec=mgrNormalize().secrets.find(x=>x.state==='cache');if(!sec)throw new Error('secret malhonnête absent');
 const rep0=mgrNormalize().rep;mgrCheatDiscovered(sec,()=>{});
 if(sec.state!=='decouvert'||mgrNormalize().strikes<1||mgrNormalize().rep>=rep0)throw new Error('conséquence malhonnête absente');
 // Choix moral
 mgrNormalize().choice=null;const ch=mgrChoiceMake('burnout',t1);
 if(ch){mr=mgrChoiceAct(0);if(!mr.ok)throw new Error('choix moral manager incorrect')}
 // Vues manager toutes sections sans undefined/NaN
 ['agence','talents','contrats','marques','deplacements','finances','reputation'].forEach(tab=>{mgrNormalize().tab=tab;mh=rpBizManager();clean2('manager '+tab,mh)});
 mh=rpBizAgences();clean2('hub agences manager',mh);if(!mh.includes('Manager / Agence de talents'))throw new Error('manager non trouvable depuis Agences');
 S.fq='manager influenceur twitch';mh=vFind();clean2('recherche manager',mh);if(!mh.includes('Manager : agence de talents'))throw new Error('recherche manager absente');
 // Vie réelle : actions, choix, objectifs, panel
 mh=vVieReelle();clean2('vie réelle',mh);
 ['Vie réelle','Santé','Stress','Sommeil','Objectifs et succès'].forEach(x=>{if(!mh.includes(x))throw new Error('vie réelle absent '+x)});
 mr=vieAct('dormir');if(!mr.ok)throw new Error('action vie dormir incorrecte');
 mr=vieAct('dormir');if(mr.ok)throw new Error('action vie répétée le même mois');
 vieNormalize().choice=null;vieChoiceMake('admin');mr=vieChoiceAct(0);if(!mr.ok)throw new Error('choix vie admin incorrect');
 vieGoalsCheck(()=>{});if(!vieNormalize().goals.agence)throw new Error('objectif agence non validé');
 // Paris sportifs : fixtures, pari simple, combiné, limite, historique, conflit talent
 const fx=betFixtures();if(fx.length<7)throw new Error('fixtures paris incomplètes');
 ['Football suisse','Football international','Hockey suisse','Tennis','MMA'].forEach(x=>{if(!fx.some(f=>f.sport.includes(x)))throw new Error('sport pari absent '+x)});
 betNormalize().limit=1000;betNormalize().staked=0;S.cash=50000;
 mr=betPlace([fx[0].id],20,0);if(!mr.ok||!mr.win||betNormalize().bets.length<1)throw new Error('pari simple gagnant incorrect '+JSON.stringify(mr));
 mr=betPlace([fx[0].id,fx[1].id],20,0.999);if(!mr.ok||mr.win)throw new Error('combiné perdant incorrect');
 betNormalize().limit=30;mr=betPlace([fx[0].id],50,0);if(mr.ok)throw new Error('limite de mise non respectée');
 betNormalize().limit=1000;mh=betPanel();clean2('paris sportifs',mh);
 ['Paris sportifs complets','Combiné','Historique des paris','Limite mensuelle'].forEach(x=>{if(!mh.includes(x))throw new Error('paris absent '+x)});
 mh=vJeu();clean2('jeux argent',mh);if(!mh.includes('Euro Millions')||!mh.includes('Paris sportifs complets'))throw new Error('jeux argent incomplet');

 // Business demandés : secteurs, création, gestion, risque, agrandissement, collab talent
 ['vet','res','ff','bar','barb','coi','gar','gym','studio','locv','agimmo','import','formation','saas','clubsport','concert','agevt','fran'].forEach(id=>{
  if(!SEC.some(x=>x.id===id))throw new Error('secteur business absent '+id)});
 S.cash=600000;const bizIds=['vet','barb','gym','studio','import','saas','concert'];
 bizIds.forEach(id=>{const x=rpCreateCompany(id,'Business Test '+id,'sarl',Math.max(by(SEC,id).start,20000));
  if(!x.ok||!x.co.biz)throw new Error('création business '+id+' incorrecte '+JSON.stringify(x))});
 const bco=S.cos.find(c=>c.s==='vet');bco.treasury+=80000;
 mh=bizPanel(bco);clean2('panel business',mh);
 ['Gestion du business','Stock','Marketing','Avis Google','Risque spécifique','Collaboration talent'].forEach(x=>{if(!mh.includes(x))throw new Error('panel business absent '+x)});
 mr=bizAct('bizstock',bco.id);if(!mr.ok)throw new Error('restock business incorrect '+JSON.stringify(mr)+' treasury='+bco.treasury+' id='+bco.id);
 mr=bizAct('bizmarketing',bco.id);if(!mr.ok)throw new Error('marketing business incorrect');
 mr=bizAct('bizquality',bco.id);if(!mr.ok)throw new Error('qualité business incorrecte');
 while(bco.staff.length<2)rpHire(bco,'vente');
 mr=bizAct('bizlevel',bco.id);mr=bizAct('bizlevel',bco.id);
 if(bco.biz.level!==2)throw new Error('agrandissement business incorrect');
 if(mgrSigned().length){bco.treasury+=50000;mr=bizAct('bizcollab',bco.id);if(!mr.ok)throw new Error('collab business-talent incorrecte '+JSON.stringify(mr))}
 bizMonthly(()=>{});if(!bco.biz.last||!Number.isFinite(bco.biz.last.delta))throw new Error('mensuel business NaN');
 rpNormalize().view='ensemble';mh=vBizBase();clean2('entreprises business',mh);
 ['Marque de vêtements','Barbershop','Salle de sport','Studio musique','Import-export','Application / SaaS','Événementiel concerts','Franchise locale'].forEach(x=>{if(!mh.includes(x))throw new Error('création business absent '+x)});
 mh=vApercu();clean2('accueil simple v21',mh);
 const homeOrder=['1 · Ta situation','2 · Ton argent','3 · Objectif du moment','4 · Ce que tu peux faire maintenant','5 · Mois suivant'].map(x=>mh.indexOf(x));
 if(homeOrder.some(x=>x<0)||homeOrder.some((x,i)=>i&&x<=homeOrder[i-1]))throw new Error('accueil v21 ordre absent '+homeOrder.join(','));
 if(mh.includes('Budget du dernier mois')||mh.includes('Missions et coach')||!mh.includes('simple-next'))throw new Error('accueil v21 encore chargé');
 S.fq='';mh=vFind();clean2('recherche simple v21',mh);
 if(mh.includes('data-id="guide"')||mh.includes('data-id="aide"')||mh.includes('data-id="bilan"'))throw new Error('recherche v21 doublons visibles');
 if(!NAV.some(n=>n[1]==='Recherche')||NAV.some(n=>n[1]==='Recherche / objectifs'))throw new Error('menu recherche v21 incorrect');
 mh=vLoopPanel();clean2('boucle jeu',mh);
 ['Encore un mois','Objectifs courts','Récompense','Rival / entourage','Court terme','Moyen terme','Long terme','Rivalité manager','niveau de vie'].forEach(x=>{if(!mh.includes(x))throw new Error('boucle absent '+x)});
 const pts0=loopState().points;loopMonthly(()=>{},.9);if(!(loopState().points>pts0))throw new Error('points progression absents');
 if(!loopState().lastSummary.includes('Prochain objectif'))throw new Error('résumé du mois boucle absent');
 const claimedBefore=Object.keys(loopState().goalsDone).length;loopMonthly(()=>{},.9);
 if(Object.keys(loopState().goalsDone).length<claimedBefore)throw new Error('récompenses objectifs instables');
 S.recap={from:'janv.',to:'févr.',months:1,total:100,before:1000,after:1100,mail:0,events:[],stop:''};
 mh=vRecap();clean2('résumé mois',mh);
 if(!mh.includes('Résumé du mois')||!mh.includes('Ce mois-ci')||!mh.includes('Le mois en bref'))throw new Error('résumé punchy absent');S.recap=null;
 // ===== Vague rivalité / PNJ / compétences / associés / rachats / international / contacts =====
 // Ancienne sauvegarde sans social + ancien assistant migré sans récursion ni double salaire
 delete S.social;S.asst={n:'Ancien Assistant Test',since:S.m-3};normalizeState();
 if(!S.social||S.asst!==null||!socialNormalize().partners.some(p=>p.legacyAsst&&p.n==='Ancien Assistant Test'))throw new Error('migration ancien assistant incorrecte');
 // Compétences : formation, niveau, plafonds mensuels, effets
 S.cash=900000;socialNormalize().trainM=-99;socialNormalize().trainCount=0;
 const xp0=skillInfo('negociation').xp;mr=skillTrain('negociation');if(!mr.ok||skillInfo('negociation').xp<=xp0)throw new Error('formation compétence incorrecte');
 mr=skillTrain('negociation');if(mr.ok)throw new Error('formation même compétence répétée');
 mr=skillTrain('marketing');if(!mr.ok)throw new Error('deuxième formation incorrecte');
 mr=skillTrain('finance');if(mr.ok)throw new Error('plafond formations mensuel non respecté');
 skillGain('finance',500,'test audit');if(skillLevel('finance')<4)throw new Error('niveau compétence finance incorrect');
 mh=vSkillsPanel();clean2('compétences',mh);['Négociation','Marketing','Finance','Réseau','Gestion','Créativité','Discipline'].forEach(x=>{if(!mh.includes(x))throw new Error('compétence absente '+x)});
 // PNJ mémoire positive/négative + pourquoi
 npcRemember('test_positif','Contact Positif','Marque','aide','Vous avez aidé sans demander de retour.',24);
 npcRemember('test_negatif','Contact Négatif','Talent','arnaque','Commission cachée découverte.',-28);
 if(npcTrust('test_positif')<=55||npcTrust('test_negatif')>=55||!npcWhy('test_positif').includes('Mémoire'))throw new Error('mémoire PNJ incorrecte');
 mh=vNpcMemoryPanel();clean2('PNJ mémoire',mh);if(!mh.includes('PNJ qui se souviennent'))throw new Error('panel PNJ absent');
 // Rivalité : événement + réponses honnête/contre/sale/ignorer
 ['honnete','contre','sale','ignorer'].forEach(mode=>{socialNormalize().choice=null;const ev=rivalEvent('coup_bas');if(!ev)throw new Error('événement rival absent');
  mr=rivalRespond(mode,0);if(!mr.ok)throw new Error('réponse rival '+mode+' incorrecte')});
 mh=vRivalPanel();clean2('rivalité',mh);['Rivalité vivante','Manager / talents','Business / clients','Carrière','Réseaux'].forEach(x=>{if(!mh.includes(x))throw new Error('rivalité absent '+x)});
 // Associés multiples : salaire, parts, propositions, résultats, renégociation, séparation
 socialNormalize().partners=socialNormalize().partners.filter(p=>p.legacyAsst);
 let cand=partnerCandidates('manager')[0];mr=partnerHire(cand.id,'salaire',cand.salary+2000,0);
 if(!mr.ok||!socialNormalize().partners.some(p=>p.spec==='manager'))throw new Error('embauche associé manager salaire incorrecte '+JSON.stringify(mr));
 cand=partnerCandidates('finance')[0];mr=partnerHire(cand.id,'parts',Math.min(.35,cand.share+.08),0);
 if(!mr.ok||!socialNormalize().partners.some(p=>p.spec==='finance'&&p.comp==='parts'))throw new Error('embauche associé finance parts incorrecte');
 cand=partnerCandidates('contenu')[0];mr=partnerHire(cand.id,'salaire',100,0.999);
 if(mr.ok)throw new Error('refus candidat associé non respecté');
 let prop=socialNormalize().proposals[0];if(!prop)throw new Error('proposition associé absente');
 mr=partnerProposalAct(prop.id,'valider',0);if(!mr.ok)throw new Error('proposition associé validée incorrecte '+JSON.stringify(mr));
 const mp=socialNormalize().partners.find(p=>p.spec==='manager');partnerProposal(mp,true);prop=socialNormalize().proposals.find(x=>x.partnerId===mp.id);
 mr=partnerProposalAct(prop.id,'valider',0.999);if(mr.ok||mp.results.erreurs<1)throw new Error('erreur associé non comptée');
 mr=partnerRenegotiate(mp.id,'salaire',mp.salary+1500,0);if(!mr.ok)throw new Error('renégociation associé incorrecte');
 const cashBeforePartner=S.cash;partnerMonthly(()=>{});if(!Number.isFinite(S.cash)||socialNormalize().partners.some(p=>!Number.isFinite(p.totalPaid)))throw new Error('mensuel associés NaN');
 mh=vPartnerPanel();clean2('associés',mh);['Associés / bras droits','Qui fait quoi','Recruter un bras droit','Manager / talents','Finance / rachats'].forEach(x=>{if(!mh.includes(x))throw new Error('associés absent '+x)});
 const fp=socialNormalize().partners.find(p=>p.spec==='finance');S.cash=900000;mr=partnerSeparate(fp.id,'rachat');
 if(!mr.ok||socialNormalize().partners.some(p=>p.id===fp.id))throw new Error('rachat parts associé incorrect');
 // Rachats : annonces, audit, négociation, personnel, filiale, fusion, restructuration, revente
 acqSeedListings();const listings=rpNormalize().pmes.filter(p=>['active','vente'].includes(p.state));
 ['res','gar','studio','vet','saas','clubsport','agmkt','agtal'].forEach(sec=>{if(!listings.some(p=>p.s===sec))throw new Error('annonce rachat absente '+sec)});
 if(!listings.some(p=>p.rivalTarget))throw new Error('cible rivale rachetable absente');
 let target=listings.find(p=>p.n==='Bistrot du Quai')||listings[0];S.cash=2000000;
 mr=rpDueDiligence(target.id,2,0);if(!mr.ok||target.audit!==2||!target.known)throw new Error('audit rachat incorrect '+JSON.stringify(mr));
 mr=acqNegotiate(target.id,Math.round(rpPmePrice(target)*.92),0);if(!mr.ok&&!mr.counter)throw new Error('négociation rachat incorrecte');
 const offer1=target.counter?target.counter.amount:rpPmePrice(target);
 mr=rpBuyPme(target.id,offer1,'cash',0,{});if(!mr.ok||!mr.co||mr.co.parentId)throw new Error('rachat personnel comptant incorrect '+JSON.stringify(mr));
 const parent=mr.co;parent.treasury=2500000;
 target=rpNormalize().pmes.find(p=>['active','vente'].includes(p.state)&&p.n==='Garage des Pins')||rpNormalize().pmes.find(p=>['active','vente'].includes(p.state));
 rpDueDiligence(target.id,1,0);
 mr=rpBuyPme(target.id,rpPmePrice(target),'pret',0,{buyerId:parent.id,structure:'filiale',rename:true,newName:'Garage Groupe Test'});
 if(!mr.ok||mr.co.parentId!==parent.id||mr.co.n!=='Garage Groupe Test')throw new Error('rachat filiale par maison mère incorrect '+JSON.stringify(mr));
 const subsidiary=mr.co;mr=acqRestructure(subsidiary.id,'synergies');if(!mr.ok)throw new Error('restructuration synergies incorrecte');
 target=rpNormalize().pmes.find(p=>['active','vente'].includes(p.state)&&p.s==='studio')||rpNormalize().pmes.find(p=>['active','vente'].includes(p.state));
 const staffBeforeOrg=parent.staff.length;
 mr=rpBuyPme(target.id,rpPmePrice(target),'investisseurs',0,{buyerId:parent.id,structure:'fusion'});
 if(!mr.ok||mr.structure!=='fusion'||parent.staff.length<=staffBeforeOrg)throw new Error('fusion par entreprise incorrecte '+JSON.stringify(mr));
 mh=rpBizMarche();clean2('marché rachat groupe international',mh);
 ['Marché / rachat d’entreprises','Arbre du groupe','Expansion internationale depuis la Suisse','Moi en personne','maison mère','Filiale séparée','Fusion complète','Audit profond'].forEach(x=>{if(!mh.includes(x))throw new Error('marché rachat absent '+x)});
 mr=acqSellCompany(subsidiary.id,0.5);if(!mr.ok||S.cos.some(c=>c.id===subsidiary.id))throw new Error('revente filiale incorrecte');
 acqMonthly(()=>{});if(S.cos.some(c=>!Number.isFinite(c.treasury)||!Number.isFinite(c.debt)))throw new Error('mensuel rachats NaN');
 // International : verrouillage, remote, partenaire, bureau, envoi, marques, rachat local, mensuel
 S.cash=3000000;parent.treasury=3000000;mgrNormalize().rep=82;skillGain('reseau',700,'test international');skillGain('marketing',500,'test international');
 ['fr','de','uk','us','ae','cn'].forEach(id=>{if(!INTL_COUNTRIES[id])throw new Error('pays absent '+id)});
 mr=intlAct('fr','remote',0);if(!mr.ok||intlNormalize().markets.fr.level<1)throw new Error('international remote incorrect '+JSON.stringify(mr));
 mr=intlAct('de','partenaire',0);if(!mr.ok||intlNormalize().markets.de.presence!=='partenaire')throw new Error('international partenaire incorrect');
 mr=intlAct('uk','bureau',0);if(!mr.ok||intlNormalize().markets.uk.presence!=='bureau')throw new Error('international bureau incorrect');
 mr=intlAct('ae','envoyer',0);if(!mr.ok)throw new Error('international envoi associé/talent incorrect');
 mr=intlAct('us','marque',0);if(!mr.ok)throw new Error('international marques incorrect');
 mr=intlBuyLocal('cn');if(!mr.ok||!mr.pme||mr.pme.country!=='cn')throw new Error('rachat société locale Chine incorrect');
 const intlTotal=intlMonthly(()=>{});if(!Number.isFinite(intlTotal))throw new Error('mensuel international NaN');
 mh=vIntlPanel();clean2('international',mh);['France','Allemagne','Angleterre','États-Unis','Dubaï','Chine','Racheter une société locale'].forEach(x=>{if(!mh.includes(x))throw new Error('international absent '+x)});
 // Contacts : scène mariage agent de joueurs, discuter/échanger, entretien, intro, faux contact, promesse
 contactsNormalize().contactChoice={contact:{id:'contact_mariage_test',n:'Agent Mariage Test',role:'Agent de joueurs',door:'talents',level:1,trust:55,power:82,context:'à un mariage',country:'Suisse',since:S.m,lastM:S.m,intros:0,fake:false,note:'Peut faire entrer dans le milieu.'},expiresM:S.m+2,h:'Rencontre bien placée',p:'Scène mariage agent de joueurs'};
 mr=contactExchange('discuter');if(!mr.ok||!contactsNormalize().contacts.some(c=>c.id==='contact_mariage_test'&&c.level>=2))throw new Error('contact mariage discuter incorrect');
 mr=contactMaintain('contact_mariage_test','cafe',0);if(!mr.ok)throw new Error('entretien contact café incorrect');
 const prospectsBefore=mgrNormalize().prospects.length;mr=contactIntro('contact_mariage_test',0);
 if(!mr.ok||mgrNormalize().prospects.length<=prospectsBefore)throw new Error('introduction agent de joueurs incorrecte '+JSON.stringify(mr));
 contactsNormalize().contacts.unshift({id:'contact_fake_test',n:'Faux Contact Test',role:'Investisseur',door:'investisseurs',level:3,trust:80,power:70,context:'en soirée',country:'Suisse',since:S.m,lastM:S.m,intros:0,fake:true,note:'Douteux'});
 mr=contactIntro('contact_fake_test',0);if(mr.ok||!/Faux contact/.test(mr.text))throw new Error('faux contact non détecté');
 const promiseContact=contactsNormalize().contacts.find(c=>c.id==='contact_mariage_test');promiseContact.promiseM=S.m-1;const trustBeforePromise=promiseContact.trust;
 contactsMonthly(()=>{});if(!(promiseContact.trust<trustBeforePromise))throw new Error('promesse contact brisée sans conséquence');
 mh=vContactsPanel();clean2('contacts réseau',mh);['Contacts / réseau','portes ouvertes','Demander une intro','Agent Mariage Test'].forEach(x=>{if(!mh.includes(x))throw new Error('contacts absent '+x)});
 S.fq='mariage agent joueurs contact';mh=vFind();clean2('recherche contacts',mh);
 S.fq='racheter entreprise filiale dubai';mh=vFind();clean2('recherche rachat international',mh);
 if(!mh.includes('Rachat entreprise'))throw new Error('recherche rachat international absente');
 // Mensuel social complet sans NaN
 for(let i=0;i<12;i++){S.m++;socialMonthly(()=>{});normalizeState()}
 if(!Number.isFinite(S.cash)||!Number.isFinite(nw())||S.cos.some(c=>!Number.isFinite(c.treasury)))throw new Error('mensuel social long NaN');
 // Long terme : 36 mois manager + vie sans NaN
 for(let i=0;i<36;i++){S.m++;mgrMonthly(()=>{},{});vieMonthly(()=>{},{});normalizeState()}
 mh=rpBizManager();clean2('manager long terme',mh);mh=vVieReelle();clean2('vie long terme',mh);
 if(!Number.isFinite(nw())||!Number.isFinite(S.cash)||!Number.isFinite(mgrCo()?mgrCo().treasury:0))throw new Error('état long terme NaN');
}`, ctx);

// Employé toute sa vie + pendant patron
vm.runInContext(`
 const clean3=(label,h)=>{if(/undefined|NaN/.test(h))throw new Error('défaut rendu '+label)};
 // Ancienne sauvegarde sans emp + ancien job/staff migrés
 S=fresh();S.canton='VD';S.sex='f';S.dream='million';S.m=120;S.cash=80000;S.acct=true;S.mail.addr='test@example.ch';menu=false;
 S.job={f:'inf',lvl:3,emp:'Swisscom',sal:6500,since:60,tt:'Informaticien'};S.cos=[{n:'Ancienne Société Test',s:'inf',city:'Lausanne',emp:2,app:[],mach:1,rep:.8,avg:3000,caAvg:40000,age:60,staff:[{id:'old_emp_1',n:'Employée Ancienne',role:'vente',sal:5200,skill:70,morale:72,since:0},{id:'old_emp_2',n:'Employé Ancien',role:'production',sal:4800,skill:62,morale:58,since:12}]}];
 delete S.emp;normalizeState();
 if(!S.emp||S.job.sal13==null||!S.job.bossName||!S.job.colleagues.length||S.cos[0].staff.some(e=>e.loyalty==null||e.sal13==null))throw new Error('migration emp ancienne sauvegarde incorrecte');
 let eh=empCareerPanel();clean3('carrière employé',eh);
 ['Carrière employé','fiche de salaire','Provision impôts','Grade','Ancienneté','Formation financée'].forEach(x=>{if(!eh.includes(x))throw new Error('panel employé absent '+x)});
 eh=empBossPanel(S.cos[0]);clean3('patron demandes',eh);
 ['Patron · demandes des employés','Réputation employeur','Fidélité moyenne'].forEach(x=>{if(!eh.includes(x))throw new Error('panel patron absent '+x)});
 // Nouvelle partie / offres / candidature : termes 13e, vacances, télétravail visibles
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=108;S.cash=50000;S.acct=true;S.mail.addr='test@example.ch';S.dip={cfc:'inf'};S.xp=48;menu=false;normalizeState();genOffers();
 if(!S.offers.every(o=>typeof o.sal13==='boolean'&&o.holidays&&o.grade!=null))throw new Error('offres sans termes contrat');
 S.jres={q:'informatique',ct:'VD',m:S.m,list:S.offers.slice(0,3).map(o=>({...o,city:'Lausanne',ct:'VD'}))};eh=vJobSearch();clean3('recherche emploi termes',eh);
 if(!/brut × (12|13)/.test(eh)||!eh.includes('vacances'))throw new Error('termes offres non visibles');
 hire({f:'inf',lvl:3,emp:'Swisscom',sal:6500,tt:'Informaticien',sal13:true,holidays:25,tele:true,teleDays:2,grade:3,contract:'CDI'});
 if(!S.job.sal13||S.job.teleDays!==2||empAnnualGross()!==84500||empCareer().contracts<1)throw new Error('hire termes 13e incorrect');
 // Fiche brut/net, charges, LPP, provision impôts
 const slip=empPayslip(6500);if(!(slip.social>0&&slip.lpp>0&&slip.tax>0&&slip.net<6500&&slip.net>4500))throw new Error('fiche salaire incorrecte '+JSON.stringify(slip));
 empCareer().taxProvision=slip.tax;const imp0=S.svPockets.impots.bal;let er=empCareerAction('taxsave');
 if(!er.ok||S.svPockets.impots.bal<=imp0)throw new Error('provision impôts non mise de côté');
 // Décembre avec 13e puis sans 13e via boucle mensuelle réelle
 S.sit=null;S.mom=[];S.ot=0;S.sick=0;S.jail=0;S.pro=92;S.hp=100;S.joy=80;S.xp=0;S.m=3;let repEmp=next();if(!repEmp||repEmp.sal<12000||!empCareer().lastPayslip.thirteenth)throw new Error('13e décembre absent '+JSON.stringify(repEmp&&repEmp.sal));
 S.job.sal13=false;S.sit=null;S.mom=[];S.m=15;repEmp=next();if(!repEmp||repEmp.sal>7500||empCareer().lastPayslip.thirteenth)throw new Error('sans 13e décembre incorrect '+JSON.stringify(repEmp&&repEmp.sal));
 S.job.sal13=true;S.xp=48;
 // Augmentation acceptée/refusée, prime, formation, grade, télétravail, choix collègue/chef
 S.pro=92;S.lastRaise=-99;er=rpCareerAsk(7200,'responsabilites',0);if(er.kind!=='accepted'||S.job.sal!==7200)throw new Error('augmentation employé acceptée absente');
 S.lastRaise=-99;er=rpCareerAsk(12000,'anciennete',.999);if(er.kind!=='refused')throw new Error('augmentation employé refusée absente');
 er=empCareerAction('bonus',0);if(!er.ok||!er.amount)throw new Error('prime employé absente');
 er=empCareerAction('formation',0);if(!er.ok||empCareer().formations<1)throw new Error('formation financée employé absente '+JSON.stringify(er));
 const grade0=S.job.grade;er=empCareerAction('grade',0);if(!er.ok||S.job.grade<=grade0)throw new Error('grade employé absent');
 er=empCareerAction('tele',0);if(!er.ok||S.job.teleDays<3)throw new Error('télétravail employé absent');
 empChoiceMake('collegue',true);er=empChoiceAct(0);if(!er.ok)throw new Error('choix collègue employé incorrect');
 empChoiceMake('chef',true);const savedChoice=JSON.parse(JSON.stringify(empCareer().choice));empCareer().choice=savedChoice;normalizeState();er=empChoiceAct(0);if(!er.ok)throw new Error('choix carrière après sauvegarde/rechargement incorrect');
 // Patron : demandes employés acceptées, contre-proposées, refus + départ rival
 S.cash=500000;const co=rpCreateCompany('inf','Patron Test SA','sarl',120000).co;co.treasury=500000;while(co.staff.length<8)rpHire(co,'vente');
 empBossState().requests=[];const kinds=['augmentation','prime','heures','formation','grade','vacances','teletravail','treizieme'];
 kinds.forEach((kind,i)=>{const emp=co.staff[i];emp.since=S.m-72;emp.perf=88;emp.loyalty=70;emp.morale=75;emp.fatigue=65;if(kind==='teletravail'){emp.tele=true;emp.teleDays=0}if(kind==='treizieme')emp.sal13=false;
  const req=empStaffRequestCreate(co,emp,kind,true);if(!req)throw new Error('demande patron absente '+kind);
  const mode=i%3===1?'contre':'accepter';er=empStaffRequestAct(req.id,mode,.99);if(!er.ok)throw new Error('demande patron '+kind+' '+mode+' incorrecte '+JSON.stringify(er))});
 if(empBossState().accepted<1||empBossState().countered<1)throw new Error('compteurs patron accepté/contre absents');
 const leaver=co.staff[0];leaver.loyalty=20;leaver.morale=25;leaver.perf=92;const reqLeave=empStaffRequestCreate(co,leaver,'augmentation',true);
 er=empStaffRequestAct(reqLeave.id,'refuser',0);if(!er.ok||co.staff.some(e=>e.id===leaver.id)||empBossState().departures<1)throw new Error('refus patron départ rival absent');
 eh=rpBizPersonnel();clean3('personnel patron',eh);if(!eh.includes('Patron · demandes des employés')||!eh.includes('fidélité'))throw new Error('vue personnel patron incomplète');
 S.fq='fiche salaire 13e rh grade';eh=vFind();clean3('recherche employé',eh);if(!eh.includes('Employé toute sa vie'))throw new Error('recherche employé absente');
 S.fq='patron demandes employes augmentation';eh=vFind();clean3('recherche patron',eh);if(!eh.includes('Patron : demandes'))throw new Error('recherche patron absente');
 // Longue carrière employé + longue gestion employés sans NaN
 S.job={f:'log',lvl:2,emp:'Culligan',sal:5200,since:S.m,tt:'Magasinier-technicien d’atelier',sal13:true,holidays:25,tele:false,grade:2,contract:'CDI'};normalizeState();
 for(let i=0;i<240;i++){S.m++;S.sit=null;rpMonthly(()=>{},{sal:S.job?S.job.sal:0,tax:600});normalizeState()}
 if(!Number.isFinite(S.cash)||!Number.isFinite(nw())||S.cos.some(c=>!Number.isFinite(c.treasury)||c.staff.some(e=>!Number.isFinite(e.sal+e.morale+e.loyalty+e.fatigue))))throw new Error('longue carrière/gestion employés NaN');
 eh=empCareerPanel();clean3('carrière longue',eh);eh=rpBizPersonnel();clean3('personnel long',eh);
 if(empCareer().totalGross<=0||empBossState().employerRep<0)throw new Error('cumuls longue carrière absents');
 // Organisation, secteurs, apprentis, managers, recrutement, capacité
 S.cash=900000;const orgCo=rpCreateCompany('log','Org Test SA','sarl',200000).co;orgCo.treasury=900000;orgCo.caAvg=90000;
 while(orgCo.staff.length<10)rpHire(orgCo,'logistique');
 orgNormalize(orgCo);eh=orgPanel(orgCo);clean3('organisation',eh);
 if(!eh.includes('Organisation · secteurs')||!eh.includes('Employé de commerce')||!eh.includes('Installateur sanitaire')||!eh.includes('Recrutement : interne gratuit'))throw new Error('panneau organisation incomplet');
 let or=orgStartRecruit(orgCo,'direction','manager','linkedin',true);if(!or.ok||!orgCo.org.vacancies.length)throw new Error('recrutement LinkedIn absent');
 const vacOrg=orgCo.org.vacancies[0];vacOrg.left=0;or=orgHireCandidate(orgCo,vacOrg.id,vacOrg.candidates[0].id);if(!or.ok||!orgLeaders(orgCo).length)throw new Error('embauche manager candidat absente');
 or=orgStartRecruit(orgCo,'admin','commerce','interne');if(!or.ok)throw new Error('recrutement interne gratuit absent');
 or=rpAddApprentice(orgCo,'CFC');if(!or.ok||!orgCo.app.length||!orgCo.app[0].sal||!orgCo.app[0].former)throw new Error('apprenti CFC organisation absent');
 const appTest=orgCo.app[0];appTest.skill=90;appTest.school=90;appTest.motivation=90;const staffBeforeApp=orgCo.staff.length;rpApprenticeDone(orgCo,appTest,()=>{});orgCo.app=orgCo.app.filter(a=>a!==appTest);
 const decApp2=creditNormalize().apprDecisions.find(d=>d.name===appTest.pn);if(!decApp2)throw new Error('décision apprenti qualifié absente');apprenticeDecisionAct(decApp2.id,'engager',0);if(orgCo.staff.length<=staffBeforeApp)throw new Error('apprenti qualifié non embauché après décision');
 or=orgSetMode(orgCo,'passif');if(!or.ok||orgCo.org.mode!=='passif')throw new Error('mode passif absent');
 const capTestOrg=orgCapacity(orgCo);if(!Number.isFinite(capTestOrg.load+capTestOrg.occ+capTestOrg.payRatio))throw new Error('capacité NaN');
 or=orgCapacityAction(orgCo,'overtime');if(!or.ok)throw new Error('heures sup capacité absentes');
 or=orgCapacityAction(orgCo,'expand');if(!or.ok)throw new Error('agrandir dépôt absent');
 or=orgDecision(orgCo,orgCo.staff[0].id,'raise');if(!or.ok)throw new Error('décision patron augmenter absente');
 or=orgDecision(orgCo,orgCo.staff[0].id,'sanction');if(!or.ok||!orgCo.staff[0].warn)throw new Error('sanction patron absente');
 // TVA, fournisseurs, retours, Poste
 orgCo.caAvg=20000;vatNormalize(orgCo);const invTestOrg=vatInvoice(orgCo,10000,'vente');if(!orgCo.vat||invTestOrg.vat<=0||invTestOrg.ttc<=invTestOrg.ht)throw new Error('TVA vente absente');
 vatInvoice(orgCo,4000,'achat');if(vatDue(orgCo)<=0)throw new Error('TVA due absente');or=vatDeclare(orgCo);if(!or.ok||vatDue(orgCo)!==0)throw new Error('décompte TVA absent');
 or=supOrder(orgCo,0);if(!or.ok||!orgCo.org.supOrders.length)throw new Error('commande fournisseur absente');
 const supOrdOrg=orgCo.org.supOrders[0];supOrdOrg.left=0;or=supReceive(orgCo,supOrdOrg.id);if(!or.ok||!supOrdOrg.proof)throw new Error('contrôle réception fournisseur absent');
 supOrdOrg.issue='casse';supOrdOrg.deadline=S.m+1;or=supComplain(orgCo,supOrdOrg.id,'remboursement');if(!or.ok)throw new Error('plainte fournisseur absente');
 or=clientShip(orgCo);if(!or.ok||!orgCo.org.clientReturns.length)throw new Error('expédition client fournisseur absente');
 const retTestOrg=orgCo.org.clientReturns[0];retTestOrg.issue='manquant';retTestOrg.deadline=S.m-1;or=clientReturnAct(orgCo,retTestOrg.id,'refuser');if(!or.ok||!retTestOrg.state.includes('délai'))throw new Error('refus retour délai dépassé absent');
 or=posteSend('colis',false);if(!or.ok||!posteNormalize().shipments.length)throw new Error('La Poste colis absent');
 // Manager salarié multi-sites et pouvoirs
 S.job={f:'log',lvl:5,emp:'Culligan',sal:8500,since:S.m-60,tt:'Manager logistique',sal13:true,holidays:25,tele:true,teleDays:1,grade:5,contract:'CDI'};normalizeState();
 if(!S.job.lead||S.job.lead.team.length<8||S.job.lead.sites.length<2||!S.job.lead.sites.some(x=>x.canton==='Genève'))throw new Error('manager salarié multi-sites absent');
 eh=leadPanel(S.job);clean3('lead panel',eh);if(!eh.includes('Manager')||!eh.includes('Genève'))throw new Error('panneau manager salarié incomplet');
 or=leadDecision('inventaire',0);if(!or.ok)throw new Error('décision manager inventaire absente');
 or=leadDecision('licencier',0);if(or.ok)throw new Error('pouvoir licenciement manager grade5 devrait être refusé');
 S.job.grade=6;leadNormalize(S.job);or=leadDecision('depot',0);if(!or.ok||S.job.lead.sites.length<3)throw new Error('directeur ouverture dépôt absent');
 empCareer().headhunt=[{id:'hh-test',channel:'LinkedIn',emp:'Debrunner Acifer',sal:9500,grade:6,canton:'Genève',m:S.m}];
 or=empHeadhuntAct('hh-test','apply',0);if(!or.ok||S.job.emp!=='Debrunner Acifer')throw new Error('chasse de tête LinkedIn absente');
 // Homme/femme respectueux
 S.sex='f';sexNormalize();eh=sexLifePanel();clean3('santé femme',eh);if(!eh.includes('contraception')||eh.includes('émotive'))throw new Error('panneau femme incorrect');
 or=sexAct('sexcontra','pilule');if(!or.ok||S.sexLife.contraception!=='pilule')throw new Error('contraception absente');
 S.sex='m';eh=sexLifePanel();clean3('militaire homme',eh);if(!eh.includes('taxe d’exemption'))throw new Error('panneau militaire absent');
 // Paiements TWINT/Revolut/PayPal : devis, confirmation, annulation, limite, historique
 S.cash=50000;payNormalize();let qPay=payQuote('revolut',100,'EUR','international',false);
 if(!(qPay.fee>0&&qPay.total>qPay.baseCHF&&qPay.delay))throw new Error('devis Revolut incorrect');
 payNormalize().pending=qPay;const cashBeforePay=S.cash;or=payConfirm(null,.99);if(!or.ok||S.cash>=cashBeforePay||!payNormalize().hist.length)throw new Error('confirmation paiement absente');
 payNormalize().pending=payQuote('twint',50,'CHF','client',false);orgActDispatch('paycancel');if(payNormalize().pending)throw new Error('annulation paiement absente');
 payNormalize().twint.used=999999;or=payConfirm(payQuote('twint',50,'CHF','client',false),.99);if(or.ok)throw new Error('limite TWINT non appliquée');payNormalize().twint.used=0;
 eh=payPanel();clean3('paiements panel',eh);if(!eh.includes('TWINT')||!eh.includes('Revolut')||!eh.includes('PayPal')||!eh.includes('Nouveau virement'))throw new Error('panneau paiements incomplet');
 // Commandes en ligne
 shopNormalize().cart=[];orgActDispatch('shopadd','0:perso');if(!shopNormalize().cart.length||shopTotals().ttc<=0)throw new Error('panier commande en ligne absent');
 or=shopCheckout('twint');if(!or.ok||!shopNormalize().orders.length)throw new Error('commande en ligne checkout absent');
 // Finition
 eh=finPanel();clean3('finition panel',eh);if(!eh.includes('Scénarios')||!eh.includes('Journal de vie')||!eh.includes('Téléphone')||!eh.includes('Carte Suisse'))throw new Error('panneau finition incomplet');
 if(DIFFS.length<4||DIFFS[3][0]!=='Hardcore')throw new Error('difficultés finition absentes');
 finAct('finscenario','million');if(finNormalize().scenario!=='million')throw new Error('scénario finition absent');
 finAct('finaccess','big');if(!finNormalize().access.big)throw new Error('accessibilité finition absente');
 S.fq='twint revolut paypal virement';eh=vFind();clean3('recherche paiements',eh);if(!eh.includes('TWINT'))throw new Error('recherche paiements absente');
 S.fq='tva facture decompte';eh=vFind();clean3('recherche TVA',eh);if(!eh.includes('TVA'))throw new Error('recherche TVA absente');
 // Longue organisation sans NaN
 for(let i=0;i<60;i++){S.m++;orgMonthly(()=>{});finMonthly(()=>{});normalizeState()}
 if(S.cos.some(c=>!Number.isFinite(c.treasury)||c.staff.some(e=>!Number.isFinite(e.sal+e.morale+e.loyalty+e.fatigue))))throw new Error('longue organisation NaN');

 // Crédit, leasing, fiches, frais, budgets, Outlook, apprentis, argent sale, fiscalité, actifs, voiture
 delete S.credit;normalizeState();creditNormalize();
 S.job={f:'log',lvl:2,emp:'Culligan',sal:6500,since:S.m-24,tt:'Magasinier-technicien',sal13:true,holidays:25,tele:false,grade:2,contract:'CDI',probationUntil:S.m-12};S.pours=0;S.cash=80000;normalizeState();
 let cr=loanQuote('perso',20000,36,0,null);if(cr.decision==='refus'||!(cr.monthly>0&&cr.total>cr.financed))throw new Error('éligibilité prêt perso incorrecte '+JSON.stringify(cr));
 let lr=loanApply(cr.id);if(!lr.ok||!creditNormalize().loans.length||creditDebt()<=0)throw new Error('déblocage prêt absent');
 const balBefore=creditNormalize().loans[0].balance;creditMonthly(()=>{},{sal:6500,tax:600});if(!(creditNormalize().loans[0].balance<balBefore*1.01))throw new Error('mensualité prêt non appliquée');
 lr=loanRenegotiate(creditNormalize().loans[0].id);if(!lr.ok)throw new Error('renégociation prêt absente');
 lr=loanEarly(creditNormalize().loans[0].id,1000);if(!lr.ok)throw new Error('remboursement anticipé absent');
 S.pours=1;cr=loanEligibility('perso',20000,36,0,null);if(cr.decision!=='refus')throw new Error('prêt poursuites devrait refuser');S.pours=0;
 const bizCo=orgCo;bizCo.treasury=500000;bizCo.caAvg=120000;bizCo.avg=20000;cr=loanQuote('rachat',150000,72,22500,bizCo);lr=loanApply(cr.id);if(!lr.ok||!creditNormalize().loans.some(x=>x.type==='rachat'))throw new Error('prêt rachat/expansion absent '+JSON.stringify(lr));
 // retard/défaut
 const lateLoan=creditNormalize().loans.find(x=>x.type==='perso');S.cash=0;for(let i=0;i<3;i++)creditMonthly(()=>{},{sal:0,tax:0});if(!['late','default','closed'].includes(lateLoan.status)||creditNormalize().late<1)throw new Error('retard/défaut prêt absent');S.pours=0;S.cash=120000;
 // leasing voiture + matériel
 S.car=null;S.dip.permis=true;let lq=leaseQuote('voiture',32000,48,3200,true);if(lq.decision==='refus'||!(lq.monthly>0&&lq.residual>0&&lq.kmYear===15000))throw new Error('devis leasing voiture incorrect');
 lr=leaseApply();if(!lr.ok||!S.car||!leaseForCar())throw new Error('leasing voiture non signé');
 const cb=carCostBreakdown(S.car);if(!(cb.fuel>0&&cb.insurance>0&&cb.tax>0&&cb.parking>0&&cb.maintenance>0&&cb.depreciation>0&&cb.total>cb.cash))throw new Error('coûts voiture essence/détail absents '+JSON.stringify(cb));
 eh=vCars();clean3('voiture coûts',eh);if(!eh.includes('Carburant')||!eh.includes('Dépréciation'))throw new Error('panneau voiture essence/dépréciation absent');
 lq=leaseQuote('materiel',18000,36,1800,false);lr=leaseApply();if(!lr.ok||!creditNormalize().leases.some(x=>x.kind==='materiel'))throw new Error('leasing matériel absent');
 // fiches détaillées, erreur, export, patron
 creditNormalize().forcePayError=true;empRecordPayslip(()=>{},{sal:6500,tax:700});
 if(!empCareer().payslips.length||!empCareer().lastPayslip.avs||!empCareer().lastPayslip.unemp||!payslipText().includes('AVS/AI/APG'))throw new Error('fiche détaillée absente');
 if(!empCareer().payError)throw new Error('erreur fiche absente');lr=payslipClaim();if(!lr.ok)throw new Error('réclamation RH fiche absente');
 creditAct('payexport');if(!empCareer().payExport.includes('FICHE DE SALAIRE'))throw new Error('export fiche absent');
 lr=bossPayrollGenerate(bizCo);if(!lr.ok||!lr.record.rows.length||!(lr.record.total>0))throw new Error('fiches patron absentes');
 // notes de frais employé + patron + budget
 lr=expenseCreate('km',false);if(!lr.ok||!creditNormalize().expenses.length)throw new Error('note frais employé absente');
 S.m++;creditMonthly(()=>{},{sal:6500,tax:600});
 const bexp=bossExpenseCreate(bizCo);lr=bossExpenseAct(bexp.id,'accepter');if(!lr.ok)throw new Error('validation note frais patron absente '+JSON.stringify(lr));
 const bud=budgetEnsure(bizCo);if(!bud.formation||!bud.frais||!bud.apprentis)throw new Error('budgets annuels absents');
 lr=budgetAct(bizCo,'formation','add');if(!lr.ok)throw new Error('augmentation budget absente');
 lr=trainingRequest();if(!lr.ok&&!/budget|Formation/.test(lr.text))throw new Error('demande formation budget absente');
 // Outlook CC, signature, PDF, bulletins
 outlookNotify('incident','Incident stock test','Écart stock à contrôler.','action',bizCo,'bulletin-livraison.pdf','Léa Rochat','Manager logistique');
 const om=creditNormalize().outlook.inbox[0];if(!om||!om.body.includes('Léa Rochat')||!om.body.includes('Manager logistique')||!om.cc.includes('copie')||!om.attachment)throw new Error('Outlook CC/signature/PDF absent');
 eh=outlookPanel();clean3('outlook panel',eh);if(!eh.includes('Outlook entreprise')||!eh.includes('Pièces jointes PDF'))throw new Error('panneau Outlook absent');
 lr=pdfOpen(creditNormalize().outlook.attachments[0].id);if(!lr.ok)throw new Error('aperçu PDF absent');
 const docs=deliveryDocs(bizCo);eh=bossFinancePanel(bizCo);clean3('boss finance',eh);
 if(!eh.includes('Budgets annuels')||!eh.includes('Bulletins de livraison')||!eh.includes('signature'))throw new Error('panneau patron budgets/bulletins absent');
 // apprenti patron refus/rival + joueur offre
 const fakeApp={pn:'Test Apprenti',t:'CFC',n:'Logisticien',skill:90,school:90,motivation:80,sector:'logistique',siteId:bizCo.sites[0].id};
 const decRef=apprenticeDecisionMake(bizCo,fakeApp,()=>{});lr=apprenticeDecisionAct(decRef.id,'refuser',0);if(!lr.ok||!/rival|concurrent/.test(lr.text))throw new Error('refus apprenti rival absent');
 playerApprenticeOfferMake({k:'cfc',f:'log',emp:'Culligan'},()=>{});if(!creditNormalize().playerAppr)throw new Error('offre joueur apprenti absente');
 lr=playerApprenticeAct('partir',0);if(!lr.ok)throw new Error('choix joueur apprenti partir absent');
 // argent sale prudent, attrapé, prête-nom, black, régulariser
 let dr=dirtyAct('scam','petit',.99);if(!dr.ok||!(dr.gain>0))throw new Error('scam prudent absent');
 dr=dirtyAct('scam','gros',0);if(!dr.caught)throw new Error('scam attrapé absent');S.pours=0;S.jail=0;
 dr=dirtyScheme('prete_nom');if(!dr.ok||!creditNormalize().dirty.schemes.length)throw new Error('prête-nom absent');
 dr=dirtyScheme('black_employes');if(!dr.ok)throw new Error('black employés absent');
 S.cash=200000;dr=dirtyAct('regulariser','prudent',.99);if(!dr.ok||creditNormalize().dirty.schemes.length)throw new Error('régularisation argent sale absente');
 // défiscalisation légal/gris
 dr=taxOptAct('pilier3a');if(!dr.ok||!/Légal/.test(dr.text))throw new Error('défiscalisation légale absente');
 dr=taxOptAct('gris');if(!dr.ok||!/Zone grise|requalifiée/.test(dr.text))throw new Error('zone grise fiscale absente');
 // actifs valeur état/rareté/demande/stockage/taxe
 S.cash=200000;let ar=extBuyAsset('rolex-sub','boutique',.99);if(!ar.ok||!ar.asset.rarity||!ar.asset.demand||!ar.asset.condition)throw new Error('actif montre enrichi absent');
 extAssetTick(.02,()=>{});ar=extSellAsset(ar.asset.id);if(!ar.ok||ar.tax==null)throw new Error('revente actif taxe absente');
 eh=extViewAssets();clean3('actifs valeur',eh);if(!eh.includes('Montres')||!eh.includes('liquidité'))throw new Error('panneau actifs absent');
 // panneaux banque/recherche + longue durée
 eh=vBanqueBase();clean3('banque crédit',eh);if(!eh.includes('Prêts bancaires')||!eh.includes('Leasing détaillé')||!eh.includes('Argent sale')||!eh.includes('Défiscalisation'))throw new Error('panneau banque vague absent');
 S.fq='pret leasing fiche salaire notes frais outlook budget apprenti';eh=vFind();clean3('recherche crédit',eh);if(!eh.includes('Prêts bancaires'))throw new Error('recherche crédit absente');
 for(let i=0;i<36;i++){S.m++;creditMonthly(()=>{},{sal:S.job?S.job.sal:0,tax:600});normalizeState()}
 if(!Number.isFinite(S.cash)||!Number.isFinite(nw())||creditNormalize().loans.some(x=>!Number.isFinite(x.balance+x.monthly)))throw new Error('longue durée crédit NaN');


 // Postes bureaux/grande entreprise incarnables
 S.job={f:'log',lvl:5,emp:'Culligan',sal:8500,since:S.m-60,sal13:true,holidays:25,grade:5,contract:'CDI'};normalizeState();
 eh=orgRolePanel();clean3('postes entreprise',eh);
 if(!eh.includes('CEO')||!eh.includes('CFO')||!eh.includes('Gestionnaire de stock')||!eh.includes('Directeur RH')||!eh.includes('net ~'))throw new Error('catalogue postes entreprise absent');
 let rr=orgRoleApply('responsable_logistique',0);if(!rr.ok||S.job.tt!=='Responsable logistique'||S.job.sal!==7600)throw new Error('incarner poste responsable logistique absent');
 S.job.grade=0;rr=orgRoleApply('ceo',0);if(rr.ok)throw new Error('CEO devrait être verrouillé grade bas');

 // Postes PNJ gérables patron/manager
 const postsTest=orgPostsEnsure(bizCo);if(postsTest.length<18)throw new Error('postes PNJ entreprise absents');
 let pr=orgPostAct(bizCo,postsTest[0].id,'annonce',0);if(!pr.ok||!postsTest[0].holder)throw new Error('recrutement annonce poste absent');
 pr=orgPostAct(bizCo,postsTest[0].id,'backup',0);if(!pr.ok||!postsTest[0].backup)throw new Error('backup poste absent');
 pr=orgPostAct(bizCo,postsTest[0].id,'absence',0);if(!pr.ok||!/backup/.test(pr.text))throw new Error('absence backup poste absente');
 pr=orgPostAct(bizCo,postsTest[1].id,'promouvoir',0);if(!pr.ok)throw new Error('promotion poste absent');
 pr=orgPostAct(bizCo,postsTest[2].id,'licencier',0);if(!pr.ok||postsTest[2].holder)throw new Error('licenciement poste absent');
 eh=bossFinancePanel(bizCo);clean3('postes patron panel',eh);if(!eh.includes('Postes entreprise occupés par PNJ')||!eh.includes('Annonce payante'))throw new Error('panneau postes patron absent');


 // Relations internes, absences apprentis, intérim, cahiers des charges, CV/annonces/entretien
 S.job={f:'log',lvl:2,emp:'Culligan',sal:5000,since:S.m-18,sal13:true,holidays:25,grade:1,contract:'CDI',boss:'neutre',bossName:'Chef Test',colleagues:['Léa','Noah'],perf:70,loyalty:65,fit:65,eval:70};normalizeState();
 let wr=relAct('aider');if(!wr.ok||relScore()<=50)throw new Error('relations aider absent');
 S.m++;wr=relAct('mentor');if(!wr.ok||!relState().mentor)throw new Error('mentor relations absent');
 const relGood=relModifier();relState().conflict=85;relState().colleagues=20;relState().manager=20;relState().trust=20;relState().reputation=20;
 if(!relBlocked()||relModifier()>=relGood)throw new Error('relations blocage promotion absent');
 wr=empCareerAction('grade',0);if(wr.ok||wr.kind!=='blocked')throw new Error('promotion bloquée relations absente');
 relState().conflict=10;relState().colleagues=85;relState().manager=85;relState().trust=85;relState().reputation=85;S.m++;
 eh=relationsPanel();clean3('relations panel',eh);if(!eh.includes('Relations internes')||!eh.includes('recommandations'))throw new Error('panneau relations absent');
 // apprenti patron absences avertissement/plan/rupture + aide
 if(!bizCo.app.length)rpAddApprentice(bizCo,'CFC');
 const absApp=bizCo.app[0];absApp.absUnjust=0;absApp.warn=0;absApp.planUntil=0;absApp.motivation=35;absApp.school=40;
 apprenticeAbsenceMonthly(bizCo,absApp,()=>{},0,4);if(absApp.warn<1)throw new Error('avertissement apprenti absences absent');
 apprenticeAbsenceMonthly(bizCo,absApp,()=>{},0,3);if(absApp.warn<2||!absApp.planUntil)throw new Error('plan amélioration apprenti absent');
 wr=apprenticeAbsenceAct(bizCo.id,absApp.id,'aider');if(!wr.ok)throw new Error('aide apprenti absent');
 eh=apprenticeAbsencePanel(bizCo);clean3('apprenti absences panel',eh);if(!eh.includes('absences cours')||!eh.includes('Virer'))throw new Error('panneau absences apprenti absent');
 const ruptureApp={id:'app_rupture_test',pn:'Rupture Test',t:'CFC',n:'Logisticien',left:20,total:36,skill:40,school:35,motivation:25,absUnjust:11,warn:2,planUntil:0,age:17,sector:'logistique'};bizCo.app.push(ruptureApp);
 apprenticeAbsenceMonthly(bizCo,ruptureApp,()=>{},0,1);if(bizCo.app.includes(ruptureApp))throw new Error('rupture apprenti absences absente');
 // joueur apprenti absences/plan
 S.job=null;S.study={k:'cfc',f:'log',emp:'Culligan',y:1,n:3,left:10,fails:0,startM:S.m,abs:0,absJust:0,absUnjust:0,warn:0,skip:2};normalizeState();
 warnAbs(()=>{},'absences test');if(!S.study||S.study.warn!==1||!S.study.planUntil)throw new Error('joueur apprenti avertissement/plan absent');
 wr=playerApprenticeAbsenceAct('presence');if(!wr.ok||S.study.skip!==0)throw new Error('joueur apprenti présence absent');
 eh=playerApprenticeAbsencePanel();clean3('joueur apprenti absences',eh);if(!eh.includes('plan d’amélioration'))throw new Error('panneau joueur apprenti absences absent');
 S.study=null;
 // intérim inscription/offres/paie/conversion
 S.acct='test';S.cash=50000;S.xp=36;S.dip.cfc='log';wr=interimRegister('Adecco');if(!wr.ok)throw new Error('inscription intérim absente');
 const intOffers=interimOffers(true);if(!intOffers.length||!intOffers.some(o=>o.sal>o.base&&o.hourly>0))throw new Error('offres intérim mieux payées absentes');
 wr=interimAccept(intOffers[0].id);if(!wr.ok||!S.job||!S.job.interim||!S.job.tmp)throw new Error('mission intérim acceptée absente');
 eh=interimPanel();clean3('intérim panel',eh);if(!eh.includes('Intérim')||!eh.includes('mieux payées'))throw new Error('panneau intérim absent');
 S.job.tmp=1;S.job.perf=90;workState().interim.reputation=90;let convMade=false;for(let i=0;i<20&&!convMade;i++){workMonthly(()=>{},{});convMade=!!workState().interim.conversion}
 if(!convMade)throw new Error('conversion CDI intérim absente');
 wr=interimConvert('accepter',0);if(!wr.ok||!S.job||S.job.contract!=='CDI'||S.job.interim)throw new Error('conversion CDI acceptée absente');
 // cahiers des charges joueur/patron/PDF/avenant/surcharge
 S.job={f:'log',lvl:3,emp:'Culligan',sal:6500,since:S.m-36,sal13:true,holidays:25,grade:3,contract:'CDI',bossName:'Manager Test',perf:75,loyalty:70,fit:70,eval:75};normalizeState();
 const specDoc=specPlayerRefresh(true);if(!specDoc||!specText(specDoc).includes('Limites de pouvoir')||!specText(specDoc).includes('Backup'))throw new Error('cahier des charges joueur absent');
 wr=specAct('playerpdf');if(!wr.ok||!creditNormalize().outlook.attachments.some(a=>a.name.includes('cahier')))throw new Error('PDF cahier des charges absent');
 wr=specAct('overload');if(!wr.ok||workState().spec.overload<=0)throw new Error('surcharge cahier absent');
 wr=specAct('change',.9);if(!wr.ok||!workState().spec.pending)throw new Error('avenant cahier absent');
 wr=specAct('accept',0);if(!wr.ok||workState().spec.pending)throw new Error('signature avenant absente');
 eh=specPlayerPanel();clean3('cahier joueur panel',eh);if(!eh.includes('Cahier des charges')||!eh.includes('Évaluation'))throw new Error('panneau cahier joueur absent');
 const bossDocs=specBossDocs(bizCo);if(!bossDocs.length||!bossDocs.some(d=>d.kind==='apprenti'||d.kind==='manager'||d.kind==='directeur'))throw new Error('cahiers patron absents');
 wr=specAct('boss:'+bizCo.id+':'+bossDocs[0].id+':pdf');if(!wr.ok)throw new Error('PDF cahier patron absent');
 eh=specBossPanel(bizCo);clean3('cahier patron panel',eh);if(!eh.includes('Cahiers des charges collaborateurs'))throw new Error('panneau cahier patron absent');
 // CV vivant, annonce, sans CFC, entretien exigences salariales
 S.cv={sk:[0,1,4],m:S.m};cvSyncExperience();eh=vCV();clean3('cv vivant',eh);
 if(!eh.includes('CV vivant')||!eh.includes('Expériences sur le CV')||!eh.includes('Culligan')||!eh.includes('CV Word / PDF'))throw new Error('CV vivant absent');
 wr=cvPdf('cv');if(!wr.ok||!/Word/.test(wr.text)||!/Outlook sert seulement/.test(wr.text)||!workState().cv.letter.preview.includes('CV —'))throw new Error('CV Word/PDF absent');
 wr=cvPdf('lettre');if(!wr.ok||!/Word/.test(wr.text)||!workState().cv.letter.preview.includes('LETTRE DE MOTIVATION'))throw new Error('lettre Word/PDF absente');
 genOffers();const adOffer=S.offers.find(o=>o.lvl>=2)||S.offers[0];const ad=jobAdDetails(adOffer);eh=offDet(adOffer);clean3('annonce détaillée',eh);
 if(!eh.includes('Annonce en ligne')||!eh.includes('salaire indicatif')||!eh.includes('taux')||!eh.includes('13e')||!eh.includes('exigence salariale'))throw new Error('annonce détaillée absente');
 const noCfcOffer={f:'log',lvl:2,emp:'Culligan',ef:1,rx:0,sal13:true,holidays:25};delete S.dip.cfc;S.xp=36;workState().interim.missions=3;workState().interim.reputation=85;
 const qualNoCfc=cvQualification(noCfcOffer);if(qualNoCfc.blocked||!(chance(noCfcOffer)>0)||!/Sans CFC/.test(qualNoCfc.text))throw new Error('sans CFC expérience/intérim devrait pouvoir postuler');
 S.dip.cfc='log';
 const salOffer={f:'log',lvl:3,emp:'Culligan',ef:1,rx:0,sal:6500,sal13:true,holidays:25,hr:'RH Test',t:'Gestionnaire de stock',p:.8};salOffer.ad=jobAdDetails(salOffer);
 S.mail.addr='test@bluewin.ch';S.mail.list.unshift({id:999001,m:S.m,k:'itv',from:'RH Test, Culligan',subject:'Entretien',body:'Entretien',o:salOffer,read:true});
 S.itv={id:999001,step:3,score:6,qs:[0,1,2],ord:[[0,1,2],[0,1,2],[0,1,2]],salaryStep:true};
 eh=salaryDemandPanel(S.mail.list[0]);clean3('exigences salariales panel',eh);if(!eh.includes('prétentions salariales')||!eh.includes('Très haut'))throw new Error('panneau exigences salariales absent');
 wr=salaryDemandAct('marche',0);if(!wr.ok||!['accepte','negocie'].includes(wr.outcome)||!S.mail.list.some(x=>x.k==='offer'))throw new Error('exigence salariale marché absente '+JSON.stringify(wr));
 const salOffer2={...salOffer,sal:5000,ad:null};salOffer2.ad=jobAdDetails(salOffer2);S.mail.list.unshift({id:999002,m:S.m,k:'itv',from:'RH Test, Culligan',subject:'Entretien 2',body:'Entretien',o:salOffer2,read:true});
 S.itv={id:999002,step:3,score:0,qs:[0,1,2],ord:[[0,1,2],[0,1,2],[0,1,2]],salaryStep:true};
 wr=salaryDemandAct('tres_haut',.99);if(!wr.ok||wr.outcome!=='refuse')throw new Error('exigence trop haute devrait perdre poste '+JSON.stringify(wr));
 S.fq='relations internes apprenti absences interim cahier des charges cv annonce entretien exigences salariales';eh=vFind();clean3('recherche vague travail',eh);
 if(!eh.includes('Relations internes')||!eh.includes('Intérim')||!eh.includes('Cahiers des charges')||!eh.includes('CV vivant'))throw new Error('recherche vague travail absente');
 for(let i=0;i<24;i++){S.m++;workMonthly(()=>{},{});normalizeState()}
 if(!Number.isFinite(S.cash)||!Number.isFinite(relScore())||workState().cv.exp.some(e=>!Number.isFinite(e.since)))throw new Error('longue durée vague travail NaN');

 // Menu principal simple : Talents secondaire seulement
 const makeCo=(sec)=>{const co={id:rpId('co'),n:'Entreprise Test',s:sec||'log',city:'Lausanne',emp:6,app:[{id:'app_test_1',n:'Apprenti Test',pn:'Apprenti Test',t:'CFC',kind:'CFC',sal:950,sector:'logistique',former:'Formateur Test'}],mach:1,rep:.8,avg:3000,caAvg:60000,age:60,treasury:120000,debt:0,legal:'sarl',capital:50000,status:'active',staff:[{id:'emp_test_1',n:'Léa Logistique',role:'logistique',sal:5200,skill:70,morale:72,loyalty:65,since:0},{id:'emp_test_2',n:'Marc Manager',role:'manager',sal:8200,skill:78,morale:70,loyalty:68,since:0},{id:'emp_test_3',n:'Rita RH',role:'rh',sal:6800,skill:74,morale:75,loyalty:72,since:0},{id:'emp_test_4',n:'Paul Production',role:'production',sal:5000,skill:64,morale:66,loyalty:60,since:0}]};rpCompanyNormalize(co,0);orgNormalize(co);return co};
 // Recrutement deux camps : patron/RH/manager voit annonce, CV, tri, entretien, négociation, refus, budget
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=180;S.cash=80000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();S.cos=[makeCo('log')];const rco=S.cos[0];rco.treasury=250000;orgNormalize(rco);rco.org.budgets.salaire=60000;
 orgStartRecruit(rco,'logistique','logistique','jobup');const rvac=rco.org.vacancies[0];rvac.left=0;
 const rad=recruitAd(rco,rvac),rcands=recruitCandidates(rco,rvac);
 if(!rad.missions||!rad.profile||!/CFC|AFP/.test(rad.diploma)||!rad.canton||!(rad.budget>0)||!rcands[0].cv||!(rcands[0].ask>0))throw new Error('recrutement patron annonce/CV absent');
 clean3(recruitBossPanel(rco),'recrutement patron');
 if(!/annonces, CV candidats, exigences salariales/.test(recruitBossPanel(rco)))throw new Error('panneau recrutement patron absent');
 recruitAct('sort','salaire','','');if(recruitCandidates(rco,rvac)[0].ask>recruitCandidates(rco,rvac).at(-1).ask)throw new Error('tri candidats salaire incorrect');
 const rc1=rcands[0];if(!recruitAct('boss',rvac.id,rc1.id,'entretien',.2).ok||!rc1.interview)throw new Error('entretien candidat patron absent');
 const rneg=recruitAct('boss',rvac.id,rc1.id,'negocier',.1);if(!rneg.ok)throw new Error('négociation candidat patron absente');
 const rbefore=rco.staff.length,rhire=recruitAct('boss',rvac.id,rc1.id,'accepter',.2);if(!rhire.ok||rco.staff.length!==rbefore+1)throw new Error('embauche patron budget absente '+JSON.stringify(rhire));
 // côté employé manager/RH
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=180;S.cash=80000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();S.job={emp:'Culligan',f:'log',sal:7600,sal13:true,grade:5,lvl:5,since:S.m-36,title:'Manager logistique'};empNormalize();leadNormalize(S.job);
 const evpanel=recruitEmployeePanel();clean3(evpanel,'recrutement manager employé');
 if(!/Recrutement comme RH \\/ manager \\/ directeur/.test(evpanel)||!/CV candidat/.test(evpanel))throw new Error('recrutement manager employé absent');
 const evc=recruitEmployeeVac(false),ec=recruitCandidates(null,evc)[0],eteam=S.job.lead.team.length;
 recruitAct('emp',evc.id,ec.id,'entretien',.2);const ehire=recruitAct('emp',evc.id,ec.id,'accepter',.2);
 if(!ehire.ok||S.job.lead.team.length!==eteam+1)throw new Error('embauche manager employé absente '+JSON.stringify(ehire));
 const ec2=recruitCandidates(null,evc)[0];if(ec2&&!recruitAct('emp',evc.id,ec2.id,'refuser',.2).ok)throw new Error('refus candidat manager absent');
 // Entreprise en difficulté côté patron : retards, plaintes, redressement, injection, faillite
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=180;S.cash=80000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();S.cash=60000;S.cos=[makeCo('log')];const dco=S.cos[0];dco.treasury=-8000;dco.avg=-5000;dco.caAvg=20000;orgNormalize(dco);distressCoNormalize(dco).level=70;
 const dlogs=[];distressMonthly((t)=>dlogs.push(t),.9);const dd=distressCoNormalize(dco);
 if(!(dd.lateSalaries>0)||!(dd.arrears>0)||!(dd.complaints>0))throw new Error('difficulté patron retards/plaintes absents '+JSON.stringify(dd));
 clean3(distressBossPanel(dco),'difficulté patron');
 if(!distressAct('boss','freeze').ok||!distressCoNormalize(dco).freeze)throw new Error('gel budgets difficulté absent');
 if(!distressAct('boss','plan').ok||!distressCoNormalize(dco).plan)throw new Error('plan redressement absent');
 if(!distressAct('boss','inject').ok||dco.treasury<0)throw new Error('injection difficulté absente');
 dco.treasury=-200000;distressCoNormalize(dco).level=100;distressMonthly(()=>{},.5);
 if(dco.status!=='faillite'||dco.staff.length)throw new Error('faillite entreprise absente');
 // Côté employé : salaire non payé, plainte, ORP
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=180;S.cash=80000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();S.cash=5000;S.job={emp:'Petite PME',f:'log',sal:4500,sal13:true,grade:2,lvl:2,since:S.m-12};empNormalize();workState().distress.level=80;
 distressMonthly(()=>{},.01);const ed=workState().distress;
 if(!ed.pending||!(ed.pending.amount>0))throw new Error('salaire employé non payé absent');
 clean3(distressEmployeePanel(),'difficulté employé');
 const cashBeforeDistress=S.cash;if(!distressAct('emp','complain',.1).ok||ed.pending||S.cash<=cashBeforeDistress)throw new Error('plainte salaire employé absente');
 ed.pending={amount:3800,emp:'Petite PME',since:S.m};if(!distressAct('emp','orp',.2).ok||S.job)throw new Error('ORP salaire non payé absent');
 // Responsabilités par poste : paie, correction, qualité, backup, avertissement/licenciement répété
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=180;S.cash=80000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();S.cash=20000;S.job={emp:'Culligan',f:'com',sal:6200,sal13:true,grade:3,lvl:3,since:S.m-24,title:'Responsable paie et salaires'};empNormalize();
 if(respRole().id!=='paie')throw new Error('rôle paie non détecté '+JSON.stringify(respRole()));
 clean3(respPanel(),'responsabilités paie');
 if(!/personne qui verse les salaires/.test(respPanel()))throw new Error('responsabilité paie texte absent');
 const rerr=respError('paie',.95);if(!rerr.ok||!workState().resp.pending||workState().resp.warnings<1)throw new Error('erreur paie avertissement absent');
 if(!respAct('corriger',.2).ok||workState().resp.pending)throw new Error('correction erreur paie absente');
 const q0=workState().resp.quality;respAct('qualite');respAct('backup');respAct('formation');
 if(workState().resp.quality<=q0||!workState().resp.backup||workState().resp.training<1)throw new Error('qualité/backup/formation responsabilité absents');
 workState().resp.warnings=3;respMonthly(()=>{},.99);if(S.job)throw new Error('licenciement erreurs répétées absent');
 const srch2=IDX.filter(x=>/recrutement|faillite|paie|marche emploi|signature contrat/i.test(x[0]+' '+x[1]));
 if(srch2.length<3)throw new Error('recherche recrutement/difficulté/responsabilité absente');
 const extraRoles=['qualite_renforcee','securite_travail','juridique','acheteur_strategique','production_atelier','maintenance','stock_inventaire','transport','sav_garanties','data_reporting','projets','communication_interne','rse_environnement','controle_interne_audit','adjoint_backup'];
 extraRoles.forEach(id=>{const r=orgRoles().find(x=>x[0]===id);if(!r||!(r[2]>0)||!orgRoleDetail(r).actions||!orgRoleDetail(r).errors||!orgRoleDetail(r).path)throw new Error('poste supplémentaire absent '+id)});
 clean3(orgRolePanel(),'postes supplémentaires');
 if(!/Sécurité au travail/.test(orgRolePanel())||!/Contrôle interne \\/ audit/.test(orgRolePanel()))throw new Error('panneau postes supplémentaires absent');
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=180;S.cash=80000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();S.job={emp:'Grande entreprise suisse',f:'log',sal:7000,sal13:true,grade:4,lvl:4,since:S.m-48,title:'Manager'};empNormalize();
 const roleApply=orgRoleApply('securite_travail',.01);if(!roleApply.ok||jobTitle(S.job)!=='Sécurité au travail')throw new Error('incarner sécurité travail absent '+JSON.stringify(roleApply));
 clean3(roleTaskPanel(),'tâches sécurité');
 if(!roleTaskAct('faire',.5).ok||!roleTaskAct('controle',.5).ok)throw new Error('actions concrètes poste absent');
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=180;S.cash=80000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();S.cos=[makeCo('log')];const xco=S.cos[0];xco.treasury=300000;orgNormalize(xco);const xposts=orgPostsEnsure(xco);
 extraRoles.forEach(id=>{if(!xposts.some(p=>p.roleId===id))throw new Error('poste PNJ supplémentaire absent '+id)});
 const xpost=xposts.find(p=>p.roleId==='data_reporting');const xhire=orgPostAct(xco,xpost.id,'annonce',.2);
 if(!xhire.ok||!xpost.holder)throw new Error('recruter PNJ data absent '+JSON.stringify(xhire));
 if(!orgPostAct(xco,xpost.id,'remplacer',.3).ok)throw new Error('remplacer PNJ data absent');
 // Marché emploi vivant + signature contrat/cahier des charges
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=180;S.cash=80000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();S.job={emp:'Culligan',f:'log',sal:4500,sal13:true,grade:2,lvl:2,since:S.m-12,title:'Magasinier'};empNormalize();
 const moffers=marketGen(true);
 if(moffers.length<10||new Set(moffers.map(o=>o.emp)).size<6||new Set(moffers.map(o=>o.canton)).size<3)throw new Error('marché emploi entreprises/cantons insuffisants');
 if(!moffers.some(o=>o.interim)||!moffers.some(o=>/sans CFC possible/.test(o.diploma))||!moffers.some(o=>o.grade>=3))throw new Error('marché emploi intérim/CFC/niveaux absent');
 clean3(marketPanel(),'marché emploi');
 if(!/Marché de l’emploi vivant/.test(marketPanel())||!/contre-offre/.test(marketPanel()))throw new Error('panneau marché emploi absent');
 const mo=moffers.find(o=>o.grade<=3)||moffers[0];const mres=marketAct('apply:'+mo.id,.55);
 if(!marketNormalize().counter)throw new Error('contre-offre employeur actuel absente '+JSON.stringify(mres));
 if(!marketAct('counter-accept').ok||S.job.sal<=4500)throw new Error('acceptation contre-offre absente');
 const mo2=marketGen(true).find(o=>o.grade<=3)||marketGen(false)[0];const mres2=marketAct('poach:'+mo2.id,.2);
 if(!mres2.ok||S.job.emp!==mo2.emp)throw new Error('débauchage/changement entreprise absent '+JSON.stringify(mres2));
 if(!contractNormalize().pending)throw new Error('contrat à signer après débauchage absent');
 clean3(contractPanel(),'contrat signature');
 if(!/Signer contrat \\+ cahier des charges/.test(contractPanel())||!/période d’essai/.test(contractPanel()))throw new Error('panneau signature contrat absent');
 const salBefore=contractNormalize().pending.sal;contractAct('negotiate',.1);
 if(contractNormalize().pending.sal<=salBefore)throw new Error('négociation avant signature absente');
 if(!contractAct('sign',.2).ok||contractNormalize().pending||contractNormalize().signed<1)throw new Error('signature contrat/cahier absente');
 contractMake({emp:'Migros',title:'Gestionnaire de stock',sal:5600,sal13:true,place:'Lausanne',canton:'VD',prevJob:JSON.parse(JSON.stringify(S.job))});
 if(!contractAct('refuse',.2).ok||contractNormalize().pending)throw new Error('refus signature contrat absent');
 S=fresh();S.canton='VD';S.sex='m';S.dream='million';S.m=180;S.cash=80000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();S.cos=[makeCo('log')];const cco=S.cos[0];orgNormalize(cco);
 clean3(contractBossPanel(cco),'contrats patron');
 const cemp=cco.staff[0];if(!contractBossAct(cemp.id,.2).ok||!cemp.contractSigned||!cemp.specSigned)throw new Error('faire signer employé absent');
 if(cco.app[0]&&!contractBossAct('app:'+cco.app[0].id,.2).ok)throw new Error('faire signer apprenti absent');
 clean3(balancePanel(),'objectifs progression');
 if(!/court, moyen, long terme/.test(balancePanel()))throw new Error('objectifs balance absents');
 if(NAV.map(x=>x[1]).join('|')!=='Accueil|Vie|Carrière|Business|Argent|Recherche')throw new Error('menu principal incorrect '+NAV.map(x=>x[1]).join('|'));
 if(NAV.some(x=>/talent/i.test(x[1])))throw new Error('Talents ne doit pas être menu principal');
 S.job={f:'log',lvl:2,emp:'Culligan',sal:6500,since:S.m-24,sal13:true,holidays:25,grade:2,contract:'CDI'};normalizeState();eh=empCareerPanel();clean3('carrière manager optionnel',eh);if(!eh.includes('Carrière manager de talents (optionnel, secondaire)'))throw new Error('voie manager secondaire carrière absente');

`, ctx);



// Sauvegardes multiples nommées, code personnel, sons, événements rares, tutoriel vivant
vm.runInContext(`
 S=fresh();S.canton='VD';S.sex='m';S.name='RiandoTest';S.dream='million';S.m=36;S.cash=12345;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();
 for(let n=1;n<=6;n++)localStorage.removeItem('fortune-leman-slot-'+n);
 document.getElementById('slot-name-1').value='Partie sérieuse test';
 act('slotsave','1');
 if(!slot(1)||slot(1).name!=='Partie sérieuse test'||!valid(slot(1).state))throw new Error('emplacement nommé absent');
 act('slotdup','1');
 if(!slot(2)||!/copie/.test(slot(2).name))throw new Error('duplication emplacement absente');
 const panel=saveSlotsPanel()+saveCodePanel()+soundPanel();
 if(!panel.includes('Sauvegardes multiples')||!panel.includes('Code de sauvegarde personnel')||!panel.includes('Mute'))throw new Error('panneaux sauvegarde/sons absents');
 if(/undefined|NaN/.test(panel))throw new Error('undefined/NaN panneaux sauvegarde');
 const code=enc(S);const restored=dec(code);
 if(!valid(restored)||restored.name!=='RiandoTest')throw new Error('code personnel export/import absent');
 document.getElementById('code').value=code;S.cash=1;act('coderest');
 if(S.cash!==12345)throw new Error('restauration code personnel absente');
 act('slotdel','2');
 if(!slot(2))throw new Error('suppression sans confirmation');
 act('slotdel','2');
 if(slot(2))throw new Error('suppression confirmée absente');
 act('snd','off');if(snd)throw new Error('mute absent');
 act('sndtest','mail');if(!snd)throw new Error('test son réactivation absent');
 const cashBeforeRare=S.cash;const evRare=rareEvent(true,0);
 if(!evRare||evRare.id!=='heritage'||S.cash<=cashBeforeRare||finNormalize().rareN<1)throw new Error('événement rare héritage absent');
 if(rareEvent(false,0)!==null)throw new Error('événement rare non plafonné');
 const tutLiveHtml=tutLivePanel()+funBalancePanel()+finPanel();
 if(!tutLiveHtml.includes('Tutoriel vivant')||!tutLiveHtml.includes('Fun et équilibrage'))throw new Error('tutoriel vivant/équilibrage absent');
 if(/undefined|NaN/.test(tutLiveHtml))throw new Error('undefined/NaN tutoriel vivant');
 // Ancienne sauvegarde sans finish/rare : migration douce
 const oldSave=JSON.parse(JSON.stringify(S));delete oldSave.finish;S=Object.assign(fresh(),oldSave);normalizeState();
 if(!S.finish||finNormalize().rareN!==0)throw new Error('migration ancienne sauvegarde finish absente');
 // Longue durée 16 -> 65 ans sans NaN dans les panneaux clés
 S=fresh();S.canton='VD';S.sex='f';S.name='LongueVie';S.dream='million';S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();
 for(let i=0;i<700&&!S.final;i++){S.sit=null;S.mom=[];S.abs2=null;act('next')}
 if(age()<64)throw new Error('longue durée âge incorrect '+age());
 const longPanels=finPanel()+saveSlotsPanel()+tutLivePanel();
 if(/undefined|NaN/.test(longPanels))throw new Error('undefined/NaN longue durée');
 if(NAV.map(x=>x[1]).join('|')!=='Accueil|Vie|Carrière|Business|Argent|Recherche')throw new Error('menu principal modifié');
`, ctx);


// Libre arbitre, réinsertion, reconversion, formation, lettre Word/PDF, CV mensonger, postuler sans qualification
vm.runInContext(`
 const cleanFree=(label,html)=>{if(/undefined|NaN/.test(html))throw new Error('undefined/NaN '+label);return html};
 S=fresh();S.canton='VD';S.sex='m';S.name='LibreTest';S.dream='million';S.m=24;S.cash=30000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();
 startStudy('gym');if(!S.study||S.study.k!=='gym')throw new Error('gymnase départ absent');
 let fr=freeAct('switch');if(!fr.ok||S.study)throw new Error('arrêt études absent '+JSON.stringify(fr));
 startStudy('cfc','log',null,false,'Culligan');if(!S.study||S.study.k!=='cfc'||S.study.f!=='log')throw new Error('arrêt études -> CFC absent');
 fr=freeAct('pause');if(!fr.ok||S.study||!freeNormalize().paused)throw new Error('pause CFC absente');
 fr=freeAct('resume');if(!fr.ok||!S.study||S.study.f!=='log')throw new Error('reprise CFC absente');
 fr=freeAct('switch');startStudy('cfc','com',null,false,'Migros');
 if(!S.study||S.study.f!=='com')throw new Error('abandon CFC -> autre CFC absent');
 fr=freeAct('work');if(!fr.ok||S.study||S.vsub!=='emploi')throw new Error('travailler sans diplôme absent');
 // Reprise adulte + passerelle
 S.m=168;S.dip.matu=null;normalizeState();S.vsub='form';
 let formHtml=cleanFree('formation adulte',vVie());
 if(!formHtml.includes('Libre arbitre, réinsertion et formation')||!formHtml.includes('Gymnase pour adultes'))throw new Error('reprise adulte absente');
 S.dip.matu='pro';formHtml=vVie();if(!formHtml.includes('Passerelle maturité professionnelle'))throw new Error('passerelle absente');
 startStudy('passerelle');if(!S.study||S.study.k!=='passerelle')throw new Error('passerelle start absent');
 freeAct('quit');freeAct('quit');if(S.study)throw new Error('arrêt définitif absent');
 // Réinsertion : bilan, stage, ORP/RI, validation, retour
 S.job=null;S.chom=0;S.soc=false;S.xp=48;S.cash=30000;
 if(!freeAct('bilan').ok)throw new Error('bilan absent');
 if(!freeAct('stage').ok||!S.job||!freeNormalize().measure)throw new Error('stage réinsertion absent');
 for(let i=0;i<3;i++)freeTick(()=>{});
 if(freeNormalize().measure)throw new Error('fin mesure réinsertion absente');
 S.job=null;if(!freeAct('validation',.1).ok||S.dip.cfc!=='log')throw new Error('validation acquis absente');
 if(!freeAct('retour').ok)throw new Error('retour progressif absent');
 if(!freeAct('orp').ok)throw new Error('ORP absent');
 S.cash=1000;if(!freeAct('ri').ok||!S.soc)throw new Error('revenu insertion absent');
 // Formation annexe adaptée logisticien + expiration/renouvellement + financement + temps partiel
 S.soc=false;S.cash=50000;S.job={f:'log',lvl:2,emp:'Culligan',sal:5000,since:S.m-24,sal13:true,grade:2,contract:'CDI'};normalizeState();
 const rec=freeRecommended();if(!rec.some(x=>x.id==='cariste')&&!rec.some(x=>x.id==='sap_erp'))throw new Error('formation adaptée logisticien absente '+rec.map(x=>x.id));
 if(!freeAct('finance',.1).ok)throw new Error('financement employeur absent');
 if(!freeAct('parttime').ok||!S.job.partTime||S.job.sal!==4000)throw new Error('temps partiel formation absent');
 act('train','cariste');if(!S.train||S.train.id!=='cariste')throw new Error('formation cariste start absente');
 S.train.left=1;trainTick(()=>{});if(!S.dip.cariste||!freeNormalize().certs.cariste)throw new Error('certificat cariste/renouvellement absent');
 freeNormalize().certs.cariste=S.m-1;if(!freeCertExpired('cariste'))throw new Error('expiration certificat absente');
 act('train','cariste');if(!S.train||S.train.id!=='cariste')throw new Error('renouvellement certificat absent');
 S.train.left=1;trainTick(()=>{});
 // Lettre Word/PDF, Outlook seulement envoi, mensonges CV
 S.cv={sk:[],m:S.m};S.offers=[{f:'log',lvl:2,emp:'Culligan',city:'Le Mont-sur-Lausanne',ct:'VD',ef:1,rx:0,src:'jobs.ch'}];S.apN=0;
 if(!freeAct('letter:tone:ambitieux').ok||!freeAct('letter:target:ciblee').ok)throw new Error('ton/cible lettre absent');
 const lw=freeAct('letter:word');if(!lw.ok||!/Word/.test(lw.text)||!/Outlook sert seulement/.test(lw.text))throw new Error('lettre Word/PDF absent '+JSON.stringify(lw));
 const ls=freeAct('letter:send');if(!ls.ok||!/Outlook est la boîte mail/.test(ls.text))throw new Error('envoi Outlook lettre absent');
 const cvHtml=cleanFree('CV lettre',vCV());
 if(!cvHtml.includes('CV Word / PDF')||!cvHtml.includes('Lettre de motivation Word / PDF')||cvHtml.includes('PDF CV Outlook')||cvHtml.includes('PDF lettre Outlook'))throw new Error('libellés Word/Outlook incorrects');
 if(!freeAct('lie:exp').ok||!freeAct('lie:cert').ok||cvLieLevel()<3)throw new Error('mensonges CV gradués absents');
 if(!freeAct('lie:confess').ok||cvLieLevel()!==0)throw new Error('avouer/corriger CV absent');
 // Postuler sans qualification : bouton actif, chances faibles, candidature part
 S=fresh();S.canton='VD';S.sex='m';S.name='SansQualif';S.dream='million';S.m=36;S.cash=5000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();
 S.cv={sk:[],m:S.m};S.offers=[{f:'bat',lvl:1,emp:'Entreprise peinture',city:'Lausanne',ct:'VD',ef:1,rx:24,src:'jobs.ch',tt:'Aide-peintre AFP'}];S.apN=0;S.vsub='emploi';
 const empHtml=cleanFree('emploi sans qualif',vVie());
 if(!empHtml.includes('Postuler')||empHtml.includes('qualification insuffisante'))throw new Error('postuler sans qualification affichage incorrect');
 const pLow=chance(S.offers[0]);if(!(pLow>0&&pLow<.35))throw new Error('chances faibles sans qualification incorrectes '+pLow);
 const pendBefore=S.pend.length;act('apply','0');
 if(S.pend.length!==pendBefore+1)throw new Error('candidature sans qualification non envoyée');
 if(!freeAct('spontaneous').ok)throw new Error('candidature spontanée absente');
 // Impossible : causes exactes au clic
 S.acct=false;S.mail.addr=null;S.offers=[{f:'med',lvl:5,emp:'CHUV',city:'Lausanne',ct:'VD',ef:1,rx:0,src:'jobs.ch'}];S.apN=0;
 const causes=applyCauses(S.offers[0]).join(' · ');
 if(!/compte bancaire/.test(causes)||!/adresse e-mail/.test(causes)||!/légal\\/sécurité strict/.test(causes))throw new Error('causes candidature impossible incomplètes '+causes);
 // Ancienne sauvegarde sans free/letter/lies
 const oldFree=JSON.parse(JSON.stringify(S));delete oldFree.free;S=Object.assign(fresh(),oldFree);normalizeState();
 if(!S.free||!workState().cv.letter||!workState().cv.lies)throw new Error('migration libre arbitre/lettre absente');
 cleanFree('panneau libre',freePanel()+letterPanel());
 // Début réaliste CHF 200 école
 S=fresh();S.canton='VD';S.sex='m';S.name='Debut200';S.dream='million';S.m=0;S.cash=200;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();
 const startHtml=startProgressionPanel();if(!startHtml.includes('argent de poche')||!startHtml.includes('ordinateur d’occasion')||!startHtml.includes('micro-business en ligne'))throw new Error('progression début absente');
 let locked=freeAct('real:microonline');if(locked.ok||!/ordinateur requis/.test(locked.text))throw new Error('micro-business sans ordinateur non verrouillé');
 locked=freeAct('real:pcocc');if(locked.ok||!/petits jobs/.test(locked.text))throw new Error('ordinateur sans budget message absent');
 if(!freeAct('real:pocketjob',.9).ok||S.cash<=200)throw new Error('petit job début absent');
 S.cash=400;if(!freeAct('real:pcocc').ok||freeNormalize().start.pc!==1)throw new Error('ordinateur occasion absent');
 S.cash=400;if(!freeAct('real:onlinecourse',.9).ok||freeNormalize().start.online<1)throw new Error('formation en ligne absente');
 locked=freeAct('real:microonline');if(locked.ok||!/capital de départ/.test(locked.text))throw new Error('micro-business capital message absent');
 S.cash=500;if(!freeAct('real:microonline').ok||!freeNormalize().start.micro)throw new Error('micro-business en ligne absent');
 const bigLock=rpCreateCompany('log','Gros Business Test','sarl',70000);if(bigLock.ok||!/Gros business verrouillé|avant 18 ans/.test(bigLock.text))throw new Error('gros business début non verrouillé '+JSON.stringify(bigLock));
 S.fq='';const guideHtml=guidePanel();cleanFree('guide',guideHtml);
 if(!guideHtml.includes('Guide / aide-mémoire')||!guideHtml.includes('où trouver quoi')||!guideHtml.includes('Parcours débutant')||!guideHtml.includes('Glossaire simple')||!guideHtml.includes('Je suis bloqué')||!guideHtml.includes('franchise'))throw new Error('guide aide-mémoire absent');
 S.fq='franchise';if(!guidePanel().includes('Franchise'))throw new Error('recherche guide absente');S.fq='';
 if(vFind().includes('Guide / aide-mémoire')||!vFind().includes('Que cherchez-vous'))throw new Error('recherche simple absente');
 // Vie réelle suisse
 S.job={f:'log',lvl:2,emp:'Culligan',sal:4500,since:S.m,sal13:false,perf:60};S.study=null;normalizeState();
 const realHtml=realLifePanel();cleanFree('vie réelle',realHtml);
 if(!realHtml.includes('13e salaire non automatique')||!realHtml.includes('12 salaires')||!realHtml.includes('Chômage : pas 100 %')||!realHtml.includes('franchise, quote-part, subside')||!realHtml.includes('dossier/garant/caution')||!realHtml.includes('assurance jeune conducteur')||!realHtml.includes('Trou CV')||!realHtml.includes('places limitées'))throw new Error('panneau vie réelle incomplet');
 if(!freeAct('real:gap').ok||!freeNormalize().gapPrepared)throw new Error('trou CV absent');
 const hous=freeAct('real:housing');if(!/Dossier logement|Refus logement/.test(hous.text))throw new Error('logement dossier/refus absent');
 S.job.sal=2500;const hous2=freeAct('real:housing');if(hous2.ok||!/Refus logement probable/.test(hous2.text))throw new Error('refus loyer trop élevé absent');
 S.job.sal=4500;const vac=freeAct('real:vacation',.1);if(!/Vacances/.test(vac.text))throw new Error('vacances vie réelle absentes');
 if(!freeAct('real:overtime').ok)throw new Error('heures sup vie réelle absentes');
 S.cash=5000;S.dip.permis=0;const pm=freeAct('real:permitmock',.9);if(pm.ok||!/Examen blanc permis raté/.test(pm.text))throw new Error('échec examen blanc absent');
 if(!freeAct('real:healthcert').ok)throw new Error('certificat médical absent');
 const lc=freeAct('real:loancheck');if(!lc.text.includes('Banque'))throw new Error('refus pret explication absente');
 // Impôts selon revenu
 S.job=null;S.study={k:'cfc',f:'log',y:1,n:3,left:12,emp:'Culligan'};S.m=60;normalizeState();
 if(taxProvisionFor(1250,1250)!==0||!/impôts nuls/.test(taxExplainText(1250)))throw new Error('impôts apprenti non nuls');
 S.study=null;S.job={f:'log',lvl:2,emp:'Culligan',sal:1800,since:S.m,stage:1,tmp:3};if(taxProvisionFor(1800,1800)!==0)throw new Error('impôts stage/réinsertion non nuls');
 S.job={f:'log',lvl:2,emp:'Culligan',sal:4500,since:S.m,sal13:true};const tax4500=taxProvisionFor(4500,4200);if(!(tax4500>150&&tax4500<800))throw new Error('provision impôts salarié 4500 incorrecte '+tax4500);
 S.job.sal=9000;if(taxProvisionFor(9000,8500)<=tax4500)throw new Error('progression impôts absente');
 if(!taxPanel().includes('Acomptes seulement'))throw new Error('explication impôts absente');
 syncSavings();S.svPockets.impots.bal=600;S.job.sal=1200;S.job.stage=1;const taxAdj=freeAct('taxadjust');if(!taxAdj.ok||S.svPockets.impots.bal!==0)throw new Error('ajustement/remboursement impôts absent '+JSON.stringify(taxAdj));
 if(NAV.map(x=>x[1]).join('|')!=='Accueil|Vie|Carrière|Business|Argent|Recherche')throw new Error('menu principal modifié libre arbitre');
`, ctx);



// Immersion curatée encore un mois
vm.runInContext(`
 const cleanImm=(label,html)=>{if(/undefined|NaN/.test(html))throw new Error('undefined/NaN '+label);return html};
 S=fresh();S.canton='VD';S.sex='m';S.name='ImmersionTest';S.dream='million';S.m=36;S.cash=12000;S.acct=true;S.mail.addr='test@example.ch';S.bd={d:12,m:0};menu=false;normalizeState();
 let immHtml=cleanImm('immersion',immPanel()+finPanel());
 if(!immHtml.includes('Encore un mois')||!immHtml.includes('Objectif court')||!immHtml.includes('réputation locale')||!immHtml.includes('Lausanne'))throw new Error('panneau immersion absent');
 if(!immCalendar().length)throw new Error('calendrier immersion vide');
 const ev1=immEvent(true,.1);if(!ev1||immNormalize().eventCount!==1)throw new Error('événement immersion absent');
 const ev2=immEvent(false,.1);if(ev2)throw new Error('plafond un événement par mois absent');
 const wev=immWeatherEvent(true,.1);if(!wev||!/mouillée|Neige|retardée|ralenti|reporté/.test(wev.t)||!/Protéger|Reporter|Prévenir|Ralentir|rembourser/.test(wev.d))throw new Error('météo imprévu absent '+JSON.stringify(wev));
 const ch=immChoiceMake(true);if(!ch||!ch.h)throw new Error('choix moral absent');
 const repBefore=immNormalize().localRep;const immCr=immChoiceAct('good');
 if(!immCr.ok||immNormalize().localRep<=repBefore||!immNormalize().memories.length)throw new Error('mémoire choix moral absente');
 immMonthly(()=>{});immHtml=cleanImm('immersion monthly',immPanel());
 if(!immHtml.includes('Mémoire de vos choix'))throw new Error('mémoire choix panneau absente');
 const oldImm=JSON.parse(JSON.stringify(S));delete oldImm.imm;S=Object.assign(fresh(),oldImm);normalizeState();
 if(!S.imm||immNormalize().localRep!==50)throw new Error('migration immersion absente');
 S.cos=[{id:'co-test',n:'Terrassement Test',s:'con',emp:12,app:[],sites:[{id:'s1',city:'Lausanne'}],staff:[{skill:72},{skill:68}],treasury:80000,caAvg:45000,avg:6000,rep:.72,city:'Lausanne',legal:'sarl',capital:20000,debt:0,vat:true,avs:true,ide:'CHE-000'}];normalizeState();
 const compHtml=cleanImm('concurrence',compPanel(S.cos[0]));
 if(!compHtml.includes('Orllati')||!compHtml.includes('appels d’offres')||!compHtml.includes('Sous-traiter'))throw new Error('concurrence Orllati absente');
 const compWin=compAct('qualite',0);if(!compWin.ok||!/Contrat gagné face à/.test(compWin.text))throw new Error('appel offres gagné absent '+JSON.stringify(compWin));
 const compSub=compAct('sub',.5);if(!compSub.ok||!/Sous-traitance/.test(compSub.text))throw new Error('sous-traitance gros acteur absente');
 if(NAV.map(x=>x[1]).join('|')!=='Accueil|Vie|Carrière|Business|Argent|Recherche')throw new Error('menu principal modifié immersion');
`, ctx);


// Début école obligatoire, canton, embranchements, sans diplôme
vm.runInContext(`
 const cleanSchool=(label,html)=>{if(/undefined|NaN/.test(html))throw new Error('undefined/NaN '+label);return html};
 // Vaud VP, effort, points, refus gymnase possible vers CFC
 S=fresh();S.sex='m';S.age0=16;S.origin='suisse';S.nat='Suisse';menu=false;act('pick','VD');normalizeState();
 if(schoolNormalize().stage!=='level')throw new Error('début école obligatoire absent');
 let sh=cleanSchool('school VD',schoolPanel()+cantonPanel()+branchPanel());
 if(!sh.includes('dernière année d’école obligatoire')||!sh.includes('VP')||!sh.includes('École de la Transition')||!sh.includes('COFOP')||!sh.includes('SeMo'))throw new Error('panneau école Vaud incomplet');
 if(!freeAct('school:level:vp').ok||schoolNormalize().stage!=='final')throw new Error('niveau VP absent');
 if(!freeAct('school:effort:hard').ok)throw new Error('effort école absent');
 const ex=schoolExam(.9);if(!ex.ok||schoolNormalize().points<70||schoolNormalize().stage!=='orientation')throw new Error('examens points gymnase absents '+JSON.stringify(ex)+' '+schoolNormalize().points);
 if(!freeAct('school:choose:cfc').ok||S.study)throw new Error('refus gymnase vers CFC absent');
 if(!lifeBranchSummary().includes('Vaud')||!branchPanel().includes('histoire unique'))throw new Error('embranchement histoire absent');
 // Vaud VG1, points bas, gymnase bloqué expliqué, transition puis orientation
 S=fresh();S.sex='f';S.age0=16;S.origin='suisse';S.nat='Suisse';menu=false;act('pick','VD');normalizeState();
 freeAct('school:level:vg1');freeAct('school:effort:chill');schoolExam(.1);
 if(schoolNormalize().points>=55)throw new Error('points bas VG1 incorrects '+schoolNormalize().points);
 const blockedGym=freeAct('school:choose:gym');if(blockedGym.ok||!/Gymnase direct impossible/.test(blockedGym.text)||!/Solutions/.test(blockedGym.text))throw new Error('cause gymnase bloqué absente');
 if(!freeAct('school:choose:transition').ok||schoolNormalize().stage!=='transition')throw new Error('transition Vaud absente');
 for(let i=0;i<10;i++)schoolMonthly(()=>{});
 if(schoolNormalize().stage!=='orientation'||schoolNormalize().points<55)throw new Error('fin transition points absente '+schoolNormalize().points);
 if(!freeAct('school:choose:semo').ok||S.semo!==6)throw new Error('SeMo orientation absent');
 // Cantons adaptés génériques
 for(const c of ['GE','FR','NE','VS','BE','ZH','BS','TI','ZG']){
   S=fresh();S.sex='f';S.age0=16;S.origin='suisse';S.nat='Suisse';menu=false;act('pick',c);normalizeState();
   const html=cleanSchool('canton '+c,schoolPanel()+cantonPanel()+guidePanel());
   if(!html.includes(C().n)||!html.includes(cantonImm().lang)||!html.includes('transition')||!html.includes('SeMo'))throw new Error('immersion canton absente '+c);
 }
 if(!cantonImm().school.includes('gymnase'))throw new Error('école canton générique absente');
 // Chômage / rien libre arbitre
 S=fresh();S.sex='m';S.age0=16;S.origin='suisse';S.nat='Suisse';menu=false;act('pick','FR');normalizeState();freeAct('school:level:vg2');schoolExam(.5);
 if(!freeAct('school:choose:chomage').ok||schoolNormalize().choice!=='chomage')throw new Error('choix chômer absent');
 // Ancienne sauvegarde sans schoolStart
 const oldSchool=JSON.parse(JSON.stringify(S));delete oldSchool.schoolStart;oldSchool.m=36;S=Object.assign(fresh(),oldSchool);normalizeState();
 if(!S.schoolStart||schoolNormalize().stage!=='done')throw new Error('migration schoolStart absente');
 // Sans diplôme : jobs, fiabilité, promotion/repositionnement, bilan différent
 S=fresh();S.canton='VD';S.sex='m';S.name='SansDiplome';S.dream='million';S.m=24;S.cash=3000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();
 const uh=cleanSchool('sans diplome',unqualPanel()+guidePanel());
 if(!uh.includes('Jobs non qualifiés')||!uh.includes('manœuvre')||!uh.includes('validation d’acquis')||!uh.includes('promotion interne'))throw new Error('panneau sans diplôme incomplet');
 if(!freeAct('unqual:magasin',.5).ok||!S.job||S.job.lvl!==0)throw new Error('job magasin sans diplôme absent');
 S.xp=36;freeNormalize().employ=85;S.pro=85;S.dip.cariste=1;freeNormalize().certs.cariste=S.m+60;
 if(!freeAct('unqual:reliable').ok)throw new Error('fiabilité sans diplôme absente');
 const salBeforeUnqual=S.job.sal;const prom=freeAct('unqual:promote',0);
 if(!prom.ok||S.job.sal<=salBeforeUnqual||!/Promotion interne/.test(prom.text))throw new Error('promotion interne sans diplôme absente '+JSON.stringify(prom));
 const orl=freeAct('unqual:terrain',.5);if(!orl.ok||!orl.text.includes('grands acteurs du secteur')||!orl.text.includes('jamais garanti')||!orl.text.includes('dettes, accidents, réputation'))throw new Error('trajectoire terrain sans diplôme absente '+JSON.stringify(orl));
 if(!unqualPanel().includes('gros chantiers')||!guidePanel().includes('Avancer sans attendre des années'))throw new Error('panneau trajectoire terrain absent');
 if(!lifeEndingLabel()||!vBilan().includes('histoire unique'))throw new Error('bilan embranchement absent');

 // Évolution en entreprise, responsabilités par grade, demande de recrutement
 S=fresh();S.canton='VD';S.sex='m';S.name='Evolution';S.dream='million';S.m=60;S.cash=8000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();
 S.job={f:'log',lvl:2,grade:2,emp:'Culligan',sal:4800,since:S.m-24,tt:'Magasinier',sal13:true,holidays:25,contract:'CDI',eval:70,perf:70,loyalty:60,boss:'neutre'};empNormalize();leadNormalize(S.job);
 const lowReq=leadReqSubmit('interne',0);if(lowReq.ok||!lowReq.text.includes('signalez la surcharge'))throw new Error('demande recrutement grade bas non bloquée proprement');
 if(!leadPanel(S.job).includes('Demande de recrutement')||!respPanel().includes('responsabilités simples'))throw new Error('panneaux évolution/responsabilités absents');
 S.job.grade=4;S.job.lvl=4;S.job.lead=null;leadNormalize(S.job);S.job.lead.pressure=85;S.job.lead.objectives=55;S.job.eval=80;
 const refusedReq=leadReqSubmit('interne',.999);if(!refusedReq.ok||refusedReq.kind!=='refused'||!refusedReq.text.includes('refusée'))throw new Error('refus demande recrutement absent '+JSON.stringify(refusedReq));
 const okReq=leadReqSubmit('interne',0);if(!okReq.ok||!S.job.lead.req||S.job.lead.req.stage!=='entretiens'||S.job.lead.req.candidates.length!==3)throw new Error('demande recrutement acceptée/entretiens absents '+JSON.stringify(okReq));
 const teamBefore=S.job.lead.team.length;
 if(!leadReqChoose(2).ok||S.job.lead.req.stage!=='integration')throw new Error('choix candidat absent');
 const integ=leadReqIntegrate(0);if(!integ.ok||S.job.lead.req!==null||S.job.lead.team.length!==teamBefore+1)throw new Error('intégration candidat absente '+JSON.stringify(integ));
 const spentBefore=S.job.lead.spent;const extReq=leadReqSubmit('externe',0);if(!extReq.ok||S.job.lead.spent<=spentBefore||!extReq.text.includes('externe payante'))throw new Error('annonce externe payante absente '+JSON.stringify(extReq));
 leadReqChoose(0);leadReqIntegrate(0);
 if(!guidePanel().includes('Évoluer en entreprise')||!guidePanel().includes('Demande de poste supplémentaire'))throw new Error('guide évolution absent');
 // Entreprises suisses variées + opérateurs mobiles
 const cos=MARKET_COS.map(c=>c[0]).join('|');
 for(const n of ['Orllati','Implenia','Planzer','Helsana','BCV','Lonza','ISS','Securitas','Sunrise','Salt','Administration cantonale'])if(!cos.includes(n))throw new Error('entreprise marché absente '+n);
 const mktCos=marketGen(true);if(mktCos.length!==12||marketPanel().includes('undefined')||marketPanel().includes('NaN'))throw new Error('marché emploi entreprises cassé');
 const ops=OPS.map(o=>o.n).join('|');for(const n of ['Swisscom','Sunrise','Salt','yallo','Wingo','M-Budget Mobile','Coop Mobile'])if(!ops.includes(n))throw new Error('opérateur mobile absent '+n);
 for(const n of ['Marti','Losinger Marazzi','Induni','Burkhalter','Bauwerk Parkett','PME peinture','PME menuiserie','PME toiture'])if(!cos.includes(n))throw new Error('entreprise construction absente '+n);
 const dirtyBefore=creditNormalize().dirty.acts;const dvStup=dirtyAct('vente_stupefiants','petit',.99);if(!dvStup.ok||creditNormalize().dirty.acts!==dirtyBefore+1)throw new Error('vente stupéfiants abstraite absente '+JSON.stringify(dvStup));
 if(!dirtyPanel().includes('Vente de stupéfiants'))throw new Error('bouton vente stupéfiants absent');
 if(!vTel().includes('Roaming')||!vTel().includes('M-Budget Mobile')||!vTel().includes('Facture en retard'))throw new Error('panneau opérateurs mobiles incomplet');
 if(NAV.map(x=>x[1]).join('|')!=='Accueil|Vie|Carrière|Business|Argent|Recherche')throw new Error('menu principal modifié école/canton');
`, ctx);


// Équilibrage progression + mariage/divorce
vm.runInContext(`
 const cleanProg=(label,h)=>{if(/undefined|NaN|Avni|tout casser|comme Orllati/.test(h))throw new Error('défaut progression '+label)};
 // Employé -> manager en durée raisonnable en normal
 S=fresh();S.canton='VD';S.sex='m';S.dream='patron';S.diff=1;S.m=96;S.cash=20000;S.acct=true;S.mail.addr='test@example.ch';menu=false;
 S.job={f:'log',lvl:2,grade:2,emp:'Entreprise Test',sal:5600,since:S.m-12,perf:92,eval:90,sal13:true,holidays:25};S.pro=88;S.xp=72;normalizeState();leadNormalize(S.job);S.job.lead.objectives=90;
 let monthsToManager=0;while(S.job.grade<5&&monthsToManager<60){const info=progPromoInfo(S.job);if(!info.ready){S.m+=Math.max(1,info.need-info.tenure);monthsToManager+=Math.max(1,info.need-info.tenure);continue}const pr=progPromote(0);if(!pr.ok)throw new Error('promotion manager bloquée '+JSON.stringify(pr));S.job.perf=92;S.job.eval=90;S.job.lead.objectives=90}
 if(S.job.grade!==5||monthsToManager>42)throw new Error('manager trop lent grade='+S.job.grade+' mois='+monthsToManager);
 if(!leadPanel(S.job).includes('Prochaine promotion'))throw new Error('dossier promotion absent');
 // Hardcore plus dur que normal
 const needNormal=progPromoNeed(4);S.diff=3;const needHard=progPromoNeed(4);const capHard=progLaunchCapital('net','ri');S.diff=1;
 if(!(needHard>needNormal&&capHard>progLaunchCapital('net','ri')))throw new Error('hardcore pas plus dur');
 // Sans diplôme, bon salaire -> épargne projet -> chef d’entreprise RI
 S=fresh();S.canton='VD';S.sex='f';S.dream='patron';S.diff=1;S.m=72;S.cash=2000;S.acct=true;S.mail.addr='test@example.ch';S.dip={};S.xp=72;menu=false;
 S.job={f:'log',lvl:3,grade:3,emp:'Entreprise Test',sal:6500,since:36,perf:90,eval:88,sal13:true,holidays:25};normalizeState();syncSavings();S.svPockets.business.bal=7000;syncSavings();
 const path=progPathInfo();if(path.riTarget>8500||path.liquid<path.riTarget||path.suggested<1000)throw new Error('parcours salaire-épargne-boîte trop dur '+JSON.stringify(path));
 cleanProg('parcours boîte',progPathPanel()+guidePanel());
 const bossCo=rpCreateCompany('net','Boîte Test','ri');
 if(!bossCo.ok||!S.cos.length||bossCo.co.capital!==8000||S.svPockets.business.bal>=7000)throw new Error('chef entreprise sans diplôme inaccessible '+JSON.stringify(bossCo));
 // Début école -> ordinateur/formation/micro -> business à 18 ans
 S=fresh();S.canton='VD';S.sex='m';S.dream='patron';S.diff=1;S.m=24;S.cash=1000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();
 const freeSt=freeNormalize();freeSt.start.pc=1;freeSt.start.online=1;freeSt.start.micro=true;syncSavings();S.svPockets.business.bal=8000;syncSavings();
 if(progLaunchCapital('net','ri')>=by(SEC,'net').start)throw new Error('capital lancement école pas progressif');
 const schoolCo=rpCreateCompany('net','Premier Business','ri');
 if(!schoolCo.ok||!S.cos.length)throw new Error('début école vers business bloqué '+JSON.stringify(schoolCo));
 // Mariage : discussion, contrat, snapshot, divorce selon régime
 S=fresh();S.canton='VD';S.sex='m';S.dream='famille';S.diff=1;S.m=120;S.cash=200000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();
 S.partner={n:'Partenaire Test',since:84,live:true,mar:false};rpNormalize().family.trust=82;
 const refused=rpSetRegime('separation',.99);if(refused.ok||S.partner.mar)throw new Error('discussion contrat devrait pouvoir refuser');
 const sep=rpSetRegime('separation',0);if(!sep.ok||!S.rp.family.snapshot||S.rp.family.regime!=='separation')throw new Error('contrat séparation/snapshot absent '+JSON.stringify(sep));
 S.cash+=50000;S.kids=[S.m-24];const dvSep=rpDivorce('amiable',0);
 if(!dvSep.ok||dvSep.fees!==2500||dvSep.alimony<=0||dvSep.share>5000)throw new Error('divorce séparation incorrect '+JSON.stringify(dvSep));
 S.partner={n:'Partenaire Test 2',since:96,live:true,mar:false};const acq=rpSetRegime('acquets',0);
 if(!acq.ok||acq.fee!==0||S.rp.family.regime!=='acquets'||!S.rp.family.snapshot)throw new Error('mariage sans contrat acquêts absent '+JSON.stringify(acq));
 S.cash+=100000;const dvAcq=rpDivorce('conflictuel',0);
 if(!dvAcq.ok||dvAcq.fees!==9000||dvAcq.share<=dvSep.share||dvAcq.gains<90000)throw new Error('divorce acquêts conflictuel incorrect '+JSON.stringify(dvAcq));
 cleanProg('famille',rpFamilyPanel()+guidePanel());
 if(!rpFamilyPanel().includes('Sans contrat')||!guidePanel().includes('Mariage, contrat et divorce'))throw new Error('aide mariage absente');
 if(NAV.map(x=>x[1]).join('|')!=='Accueil|Vie|Carrière|Business|Argent|Recherche')throw new Error('menu principal modifié progression');
`, ctx);



// Poste libéré en interne : promotion définitive
vm.runInContext(`
 S=fresh();S.canton='VD';S.sex='m';S.dream='carriere';S.diff=1;S.m=96;S.cash=12000;S.acct=true;S.mail.addr='test@example.ch';menu=false;
 S.job={f:'log',lvl:3,grade:3,emp:'Entreprise Test',sal:5800,since:S.m-18,perf:92,eval:90,loyalty:70,sal13:true,holidays:25};S.pro=88;S.xp=84;normalizeState();leadNormalize(S.job);S.job.lead.objectives=90;
 const vacOpen=vacCreate(true,0.5);if(!vacOpen||vacOpen.targetGrade!==4||vacOpen.sal<=5800)throw new Error('poste libéré interne absent '+JSON.stringify(vacOpen));
 if(!leadPanel(S.job).includes('Poste libéré en interne')||!leadPanel(S.job).includes('promotion définitive'))throw new Error('panneau poste libéré absent');
 const interim=vacAct('interim',0);if(!interim.ok||S.job.grade!==3||!interim.text.includes('ne donne pas encore le poste'))throw new Error('remplacement temporaire mal centré '+JSON.stringify(interim));
 const applied=vacAct('apply',0);if(!applied.ok||S.job.lead.vacancy.stage!=='entretien')throw new Error('candidature interne absente '+JSON.stringify(applied));
 const won=vacAct('interview',0);if(!won.ok||won.kind!=='won'||S.job.grade!==4||S.job.sal<vacOpen.sal||S.job.lead.vacancy!==null||!won.text.includes('Avenant signé'))throw new Error('promotion définitive poste libéré absente '+JSON.stringify(won));
 const vacOpen2=vacCreate(true,0.5);S.job.perf=35;S.job.eval=35;S.job.lead.objectives=35;S.pro=35;vacAct('apply',0);
 const lost=vacAct('interview',0.999);if(!lost.ok||lost.kind!=='lost'||!lost.text.includes('Refus motivé')||S.job.lead.vacancy!==null)throw new Error('refus poste interne absent '+JSON.stringify(lost));
 const vacOpen3=vacCreate(true,0.5);S.m=vacOpen3.deadlineM+1;vacMonthly(null);if(S.job.lead.vacancy!==null)throw new Error('expiration poste interne absente');
 if(NAV.map(x=>x[1]).join('|')!=='Accueil|Vie|Carrière|Business|Argent|Recherche')throw new Error('menu principal modifié poste interne');
`, ctx);


// Primes métier + cooptation
vm.runInContext(`
 S=fresh();S.canton='VD';S.sex='m';S.dream='carriere';S.diff=1;S.m=96;S.cash=10000;S.acct=true;S.mail.addr='test@example.ch';menu=false;
 S.job={f:'boul',lvl:2,grade:2,emp:'Boulangerie Test',sal:4800,since:S.m-18,perf:88,eval:86,loyalty:65,sal13:true,holidays:25};normalizeState();leadNormalize(S.job);
 if(bonusEligible(S.job).some(d=>d.id==='installation'))throw new Error('prime installation proposée à un boulanger');
 const badBonus=bonusAct('installation:prudent',0);if(badBonus.ok||!badBonus.text.includes('ne correspond pas'))throw new Error('prime hors métier acceptée');
 if(!bonusPanel(S.job).includes('Prime de production')||bonusPanel(S.job).includes('Prime d’installation technique'))throw new Error('panneau primes boulanger incohérent');
 S.job.f='sani';S.job.emp='Sanitaire Test';S.job.sal=6200;S.job.bonusTryM=-99;
 const instBonus=bonusAct('installation:prudent',0);if(!instBonus.ok||instBonus.kind!=='accepted'||!S.job.bonuses.installation||!instBonus.text.includes('avenant'))throw new Error('prime installation sanitaire absente '+JSON.stringify(instBonus));
 const cashBeforeBonus=S.cash;bonusMonthly(null);if(S.cash<=cashBeforeBonus)throw new Error('prime mensuelle non versée');
 S.job.bonusTryM=-99;const cooptNeg=bonusAct('cooptation:prudent',0);if(!cooptNeg.ok||!S.job.bonuses.cooptation)throw new Error('prime cooptation non négociée '+JSON.stringify(cooptNeg));
 const recCoopt=bonusAct('coopt:recommander',0.9);if(!recCoopt.ok||!S.job.coopt||recCoopt.amt<=0)throw new Error('recommandation cooptation absente '+JSON.stringify(recCoopt));
 S.job.coopt.stage='période d’essai';S.job.coopt.left=1;S.job.coopt.quality=80;const cashBeforeCoopt=S.cash;bonusMonthly(null);
 if(S.job.coopt!==null||S.cash<cashBeforeCoopt+recCoopt.amt)throw new Error('prime cooptation après essai absente');
 S.job.bonusTryM=-99;bonusAct('coopt:recommander',0.9);S.job.coopt.stage='période d’essai';S.job.coopt.left=1;S.job.coopt.quality=20;const loyBefore=S.job.loyalty;bonusMonthly(null);
 if(S.job.coopt!==null||S.job.loyalty>=loyBefore)throw new Error('risque réputation cooptation absent');
 if(NAV.map(x=>x[1]).join('|')!=='Accueil|Vie|Carrière|Business|Argent|Recherche')throw new Error('menu principal modifié primes');
`, ctx);


// Être recommandé par son entourage
vm.runInContext(`
 S=fresh();S.canton='VD';S.sex='f';S.dream='carriere';S.diff=1;S.m=84;S.cash=6000;S.acct=true;S.mail.addr='test@example.ch';menu=false;normalizeState();
 S.net=['Ami 1','Ami 2','Ancien collègue'];S.pro=82;
 if(!pistonPanel().includes('postes cachés')||pistonNetworkScore()<=35)throw new Error('panneau entourage absent');
 const askPiston=pistonAct('ask:collegue',0);if(!askPiston.ok||askPiston.kind!=='offer'||!S.piston.offer)throw new Error('poste caché recommandé absent '+JSON.stringify(askPiston));
 const hiredPiston=pistonAct('interview',0);if(!hiredPiston.ok||hiredPiston.kind!=='hired'||!S.job||!S.piston.debt)throw new Error('embauche par recommandation absente '+JSON.stringify(hiredPiston));
 S.m+=3;pistonMonthly(null);if(!S.piston.debt.state.includes('réussie'))throw new Error('confirmation essai recommandation absente');
 const repayPiston=pistonAct('repay',0);if(!repayPiston.ok||S.piston.debt!==null)throw new Error('dette morale non soldée');
 if(NAV.map(x=>x[1]).join('|')!=='Accueil|Vie|Carrière|Business|Argent|Recherche')throw new Error('menu principal modifié entourage');
`, ctx);

console.log('smoke OK : syntaxe, accueil multi-voies, origines suisse/B/G, ancienne sauvegarde, gymnase, ECG/HES, libre/business, arnaque, homme/femme, rentrée apprentissage, montants, récap, GTA Suisse complet, extension Vie suisse travail/noir/impôts/actifs/permis Philippe/sport/sponsoring, petits business et comptes épargne par objectifs, desktop modules/recherche, tutoriel débutant, Guide débutant, agences créer/intégrer/partenaire/mandats, manager/talents/marques/déplacements/malhonnête, vie réelle, paris sportifs, business demandés, rivalité/PNJ/compétences, associés bras droits, rachats/groupe/filiale/fusion, expansion internationale, contacts/mariage agent de joueurs, employé toute sa vie et demandes des employés côté patron, organisation/secteurs/dépôts/apprentis/managers/recrutement/capacité, manager salarié multi-sites, homme/femme, TWINT/Revolut/PayPal, TVA/fournisseurs/retours/La Poste, commandes en ligne, prêts/leasing/fiches/notes de frais/budgets annuels/Outlook CC signatures PDF/bulletins livraison/apprentis qualifiés/argent sale scam prête-nom black/défiscalisation/actifs valeur/essence voiture/postes bureaux grande entreprise CEO CFO COO RH IT logistique, relations internes promotion, apprentis absences avertissements plan rupture, intérim agences missions mieux payées conversion CDI, cahiers des charges PDF avenant surcharge, CV vivant annonces entretien exigences salariales, recrutement deux camps CV candidats budget, entreprise en difficulté faillite salaires retardés ORP, responsabilités poste paie stock RH finance logistique manager, postes supplémentaires qualité sécurité juridique acheteur stratégique production maintenance stock transport SAV data projets communication RSE audit adjoint incarnables recrutables, marché emploi vivant entreprises offres contre-offre débauchage, signature contrat cahier des charges avenant refus négociation, polish PC hiérarchie cartes accessibilité responsive objectifs court moyen long, finition tutoriel/difficultés/scénarios/journal/téléphone/carte/accessibilité, sauvegardes multiples nommées dupliquer supprimer confirmation, code personnel export import, sons discrets mute mail salaire promotion alerte réussite, événements rares plafonnés héritage rencontre scandale opportunité contrôle, tutoriel vivant sans bloquer, équilibrage fun encore un mois, polish PC responsive, longue durée 16-65 sans undefined NaN, libre arbitre arrêt études CFC pause reprise changement CFC adulte passerelle, réinsertion bilan stage ORP revenu insertion validation retour, formation continue annexe adaptée métier cariste SAP renouvellement financement employeur temps partiel, lettre motivation Word PDF Outlook boîte mail, CV mensonger gradué avouer corriger, postuler sans qualification chances faibles candidature spontanée causes impossibilité, immersion curatée encore un mois calendrier météo ville canton réputation locale choix moral mémoire conséquences longues événement plafonné, début dernière année école obligatoire niveau effort examens points orientation Vaud VP VG École de la Transition OPTI COFOP SeMo semestre motivation, cantons Genève Fribourg Neuchâtel Valais Berne Zurich Bâle Tessin Zoug langue loyers trajets impôts assurance subsides salaires entreprises météo jours fériés administration permis concurrence, libre arbitre embranchements histoire unique refus gymnase chômer rien passerelle, jobs non qualifiés carrière sans diplôme aide manœuvre magasin livraison nettoyage restauration chantier sécurité vente intérim fiabilité relations formations annexes validation acquis promotion interne repositionnement business trajectoire rare sans diplôme terrain machines chantier relations courage réinvestissement recrutement appels offres Orllati Implenia gros acteur régional national risques dettes accidents réputation timing jamais garanti, évolution entreprise employé senior chef équipe manager directeur responsabilités grade pouvoirs budget équipe erreurs évaluation promotion interne sans diplôme, demande recrutement poste supplémentaire justification charge budget validation chef RH direction refus acceptation annonce interne gratuite externe payante entretiens candidat intégration, entreprises suisses canton secteur PME grands groupes public privé intérim apprentissage non qualifié, opérateurs mobiles Swisscom Sunrise Salt yallo Wingo M-Budget Coop Mobile roaming famille crédit changement factures retards, économie illégale abstraite vente stupéfiants réseau chaleur police justice prison amende saisie réputation famille travail blanchiment régularisation sortie, construction Orllati Implenia Marti Losinger Marazzi Induni manœuvre maçon chef chantier conducteur travaux apprentissage sécurité météo appels offres machines sous-traitance, équilibrage progression promotions rapides normal hardcore plus dur salaire épargne projet raison individuelle Sàrl chef entreprise sans diplôme début école business, mariage sans contrat acquêts séparation communauté discussion notaire snapshot divorce amiable conflictuel pension enfants, poste libéré interne démission licenciement candidature interne entretien concurrence collègues externe promotion définitive avenant grade salaire responsabilités refus motivé poste pourvu autre remplacement temporaire secondaire, primes contrat adaptées métier installation sanitaire production vente commission chantier déplacement astreinte nuit week-end performance fidélité recrutement qualité sécurité objectifs manager négociation signature promotion avenant refus contre-proposition écrit, prime cooptation piston recommandation embauche période essai pénurie réputation, entourage famille amis anciens collègues rencontres recommandation poste caché entretien facilité confiance dette morale réputation échec prime cooptation recommandeur');
