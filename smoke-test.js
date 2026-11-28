// Smoke test: runs the main workflows and controls against index.html.
// Run:  npm install jsdom   then   node tests/smoke-test.js
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<link[^>]*>/g,'');
const errs=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://example.com/',pretendToBeVisual:true,
 virtualConsole:new (require('jsdom').VirtualConsole)().on('jsdomError',e=>errs.push(String(e.message||e)))});
const w=dom.window,d=w.document;
let pass=0,fail=0;
function ok(c,m){if(c){pass++}else{fail++;console.log('FAIL:',m)}}
function set(id,v){const e=d.getElementById(id);if(!e)throw new Error('no element '+id);e.value=v}
function login(u){w.out&&w.S.role&&w.out();set('lu',u);set('lp','demo123');w.login()}
function txt(){return d.getElementById('app').textContent}
function run(name,f){try{f()}catch(e){fail++;console.log('ERROR in',name,e.message)}}
run('login',()=>{login('investigator');ok(w.S.role=='inv','inv login');ok(txt().includes('Alert queue'),'queue shows')});
run('open+warn',()=>{w.go('alerts','AL-0001');ok(txt().includes('No evidence note'),'evidence warning')});
run('escalate limited',()=>{set('fd','Looks suspicious');set('rc','Freeze');w.act('esc');ok(w.cur().status!='Escalated','blocked without evidence');set('lr','Urgent');w.act('esc');ok(w.cur().status=='Escalated','escalates with reason')});
run('self decide blocked',()=>{login('auth.investigator');w.go('alerts','AL-0002');set('evn','note');w.act('ev');set('fd','f');set('rc','r');w.act('esc');ok(w.cur().status=='Escalated','ai escalated');set('dc','No action');set('dr','Reason here');w.act('dec');ok(w.cur().status=='Escalated','own case decision blocked')});
run('decide other',()=>{login('auth.investigator2');w.go('alerts','AL-0002');set('dc','No action');set('dr','Reason here');w.act('dec');ok(w.cur().status=='Decided','decided by other')});
run('close',()=>{login('investigator');w.go('alerts','AL-0002');set('oc','False alarm');w.act('close');ok(w.cur().status=='Closed','closed')});
run('inv cannot decide',()=>{login('investigator');w.go('alerts','AL-0001');ok(!d.getElementById('dc'),'no decision form for inv');w.S.sel='AL-0001';w.act('dec');ok(w.cur().status=='Escalated','direct call blocked');ok(w.S.log.some(x=>x.a.includes('Blocked')),'block logged')});
run('intake',()=>{login('investigator');w.go('alerts','new');set('nt','Agent');set('nw','W-5001');set('na','100');set('ng','10');set('nu','100');set('nb','1');set('nr','Accra');w.addAlert();ok(d.getElementById('ie').textContent.includes('does not match'),'type mismatch rejected');set('nw','A-5001');w.addAlert();ok(w.S.alerts.length==9,'valid alert accepted');ok(w.S.alerts[8].id=='AL-0009','ref number')});
run('head rules',()=>{login('head.fraudops');w.go('rules');set('r1','7');set('r2','4000');set('r3','10');set('r4','5');set('rr','');w.saveRules();ok(w.S.rules.bigAmt==5000,'needs reason');set('rr','Lower limit');w.saveRules();ok(w.S.rules.bigAmt==4000&&w.S.rch.length==1,'rule changed and logged')});
run('sample',()=>{login('head.fraudops');w.go('reports');w.drawSample();ok(w.S.sam.length>0,'sample drawn');login('investigator');const id=w.S.sam[0].id;w.go('alerts');set('sr-'+id,'Priority is right');set('sn-'+id,'ok');w.sampleDone(id);ok(w.S.sam[0].res,'sample recorded')});
run('reports',()=>{login('compliance');w.go('reports');ok(txt().includes('customer type'),'fairness table');w.go('audit');ok(txt().includes('Audit log'),'audit')});
run('security',()=>{login('infosec');ok(txt().includes('System status'),'status page');w.simFail();ok(w.S.failed.length==1,'failed alert');w.reproc(0);ok(w.S.failed[0].st.startsWith('Reprocessed'),'reprocessed');w.toggleOutage();ok(w.S.outage,'outage on');
 login('investigator');ok(txt().includes('System outage'),'banner');w.go('alerts','new');set('nt','Customer');set('nw','W-6001');set('na','900');set('ng','30');set('nu','800');set('nb','1');set('nr','Kumasi');const n=w.S.alerts.length;w.addAlert();ok(w.S.held.length==1&&w.S.alerts.length==n,'held in outage');
 login('infosec');w.toggleOutage();ok(!w.S.outage&&w.S.held.length==0&&w.S.alerts.length==n+1,'held processed')});
run('custops',()=>{login('investigator');w.go('alerts','AL-0003');set('rq','Confirm phone loss');w.act('req');ok(w.cur().req,'request sent');login('custops');ok(txt().includes('AL-0003'),'request visible');ok(!txt().includes('Medium'),'no priority shown');set('rs-AL-0003','Confirmed');w.respond('AL-0003');ok(w.S.alerts.find(a=>a.id=='AL-0003').resp,'responded')});
run('lockout',()=>{w.out();for(let i=0;i<3;i++){set('lu','custops');set('lp','bad');w.login()}ok(!w.S.users.find(u=>u.u=='custops').on,'locked after 3');set('lu','custops');set('lp','demo123');w.login();ok(w.S.role==null,'locked cannot login');login('sysadmin');const i=w.S.users.findIndex(u=>u.u=='custops');w.toggle(i);ok(w.S.users[i].on,'admin unlocks');login('sysadmin');w.S.sel=null;ok(!txt().includes('AL-0001'),'admin sees no cases')});
console.log('pass',pass,'fail',fail,'jsdom errors',errs.length,errs.slice(0,3));
