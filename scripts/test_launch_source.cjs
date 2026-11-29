const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const app=fs.readFileSync(require.resolve('../app.js'),'utf8');
function fragment(start,end){const a=app.indexOf(start),b=app.indexOf(end,a);assert.ok(a>=0&&b>a);return app.slice(a,b)}
test('shipped source contains no built-in member accounts or financial history',()=>{
 for(const declaration of ['const BUILTIN_REGISTERED_ACCOUNTS = [];','const DEFAULT_DEMO_TRANSACTIONS = [];','const demoRequests = [];'])assert.ok(app.includes(declaration));
 assert.doesNotMatch(app,/Password123!|password123|olasunkanmiolamide15@gmail\.com|Chinedu Eze|Aisha Bello|investor\.relations@/);
 const c={};vm.createContext(c);vm.runInContext(fragment('const state = {','// Global element handles')+';this.initial=state;',c);assert.equal(c.initial.user,null);assert.equal(c.initial.dashBalance,0);assert.equal(c.initial.kycTier,1);
});
test('cached profile cannot accept a password as authentication',()=>{
 const c={getAccountsRegistry:()=>[{email:'cached@example.invalid',password:'old-plaintext'}]};vm.createContext(c);vm.runInContext(fragment('function findAccount(','// ========================================================================='),c);
 assert.equal(c.findAccount('cached@example.invalid','old-plaintext'),null);assert.equal(c.findAccount('cached@example.invalid').email,'cached@example.invalid');
});
test('missing session routes to login without inventing a funded user',()=>{
 const views=[],c={state:{user:null,dashBalance:0},enforceNoDemoControlsInProduction(){},showView:view=>views.push(view)};vm.createContext(c);vm.runInContext(fragment('function ensureUserSession() {','window.ensureUserSession ='),c);assert.equal(c.ensureUserSession(),false);assert.equal(c.state.user,null);assert.equal(views[0],'login');
});
test('missing card details cannot trigger credential generation',()=>{
 const c={state:{user:{id:'fixture'}},window:{MidePayDB:{generateSecureCardCredentials(){throw Error('Credential generation must not run')}}},crypto:{randomUUID:()=> 'fixture-card'}};vm.createContext(c);vm.runInContext(fragment('  function normalizeCardRow(','  function resetVirtualCardState('),c);
 const row=c.normalizeCardRow({id:'fixture-card',currency:'NGN'});assert.equal(row.fullPan,'');assert.equal(row.cvv,'');assert.equal(row.expiry,'Unavailable');assert.equal(row.maskedPan,'Unavailable');
});
test('offline cached executive profile cannot grant executive access',async()=>{
 const c={state:{user:{id:'fixture',email:'cached@example.invalid',role:'executive'}},window:{},findAccount:()=>({role:'executive'}),console};vm.createContext(c);vm.runInContext(fragment('let accountLoadEpoch =','function setDashboardLoadState(')+fragment('let _isExecutiveVerified =','async function updateExecutiveNavButtons('),c);assert.equal(await c.checkExecutiveRoleFromDatabase(),false);
});
