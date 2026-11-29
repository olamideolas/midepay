const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const source=fs.readFileSync(require.resolve('../app.js'),'utf8');
const code=source.slice(source.indexOf('function validDashboardWallet('),source.indexOf('// --- System-Compatible',source.indexOf('function validDashboardWallet(')));
const A='a0000000-0000-4000-8000-000000000001',B='b0000000-0000-4000-8000-000000000001';
const wallet=(id,balance)=>({id:'wallet-'+id,user_id:id,currency:'NGN',nuban:id===A?'9000000001':'9000000002',balance});
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject};};
function harness(){
 const gates=[],saved=[],nodes={};let authUser={id:A,email:'a@example.invalid'};
 const db={isConfigured:()=>true,isProduction:()=>true,ensureProfileAndWallet:async u=>({profile:{id:u.id,full_name:u.id===A?'Alice':'Bob'},wallet:wallet(u.id,0)}),getProfile:async id=>({id}),getWallet:async id=>wallet(id,0),client:{auth:{getUser:async()=>({data:{user:authUser}})},from:table=>{let userId;return{select(){return this},eq(key,value){if(key==='user_id')userId=value;return this},order(){return this},maybeSingle(){const gate=deferred();gates.push({table,userId,...gate});return gate.promise;},limit:async()=>({data:[],error:null})};}}};
 const c={state:{user:{id:A,fullName:'Alice'},dashBalance:10,transactions:[{id:'initial'}]},window:{MidePayDB:db},document:{getElementById:id=>nodes[id]??={textContent:'',disabled:false,classList:{toggle(){}}}},isProductionEnv:()=>true,isValidUuid:()=>true,renderBalances(){},renderDashboardTransactions(){},syncUserToDashboard(){},saveAccountToRegistry:u=>saved.push({...u}),formatTxDate:x=>x,transactionStatusLabel:x=>x,console:{warn(){}}};vm.createContext(c);vm.runInContext(code,c);
 return {c,gates,saved,db,setAuth:user=>authUser=user,async started(n){for(let i=0;i<100;i++){if(gates.length>=n)return;await Promise.resolve();}throw Error('Expected wallet read did not start');}};
}
test('old account response cannot overwrite the newly selected wallet',async()=>{const x=harness(),p=x.c.loadDashboardData();await x.started(1);x.c.state.user={id:B,fullName:'Bob',walletId:'wallet-b'};x.c.state.dashBalance=200;x.c.state.transactions=[{id:'bob'}];x.gates[0].resolve({data:wallet(A,100),error:null});await p;assert.equal(x.c.state.user.id,B);assert.equal(x.c.state.dashBalance,200);assert.equal(x.c.state.transactions[0].id,'bob');assert.equal(x.saved.length,0);});
test('late wallet response cannot repopulate a logged-out screen',async()=>{const x=harness(),p=x.c.loadDashboardData();await x.started(1);if(x.c.invalidateAccountLoads)x.c.invalidateAccountLoads();x.c.state.user=null;x.c.state.dashBalance=0;x.c.state.transactions=[];x.gates[0].resolve({data:wallet(A,100),error:null});await p;assert.equal(x.c.state.user,null);assert.equal(x.c.state.dashBalance,0);assert.equal(x.c.state.transactions.length,0);assert.equal(x.saved.length,0);});
test('newer same-account refresh wins over an older successful response',async()=>{const x=harness(),old=x.c.loadDashboardData();await x.started(1);const fresh=x.c.loadDashboardData();await x.started(2);x.gates[1].resolve({data:wallet(A,200),error:null});await fresh;x.gates[0].resolve({data:wallet(A,100),error:null});await old;assert.equal(x.c.state.dashBalance,200);assert.equal(x.c.state.walletLoadState,'ready');});
test('older failure cannot turn a newer successful refresh into an error',async()=>{const x=harness(),old=x.c.loadDashboardData();await x.started(1);const fresh=x.c.loadDashboardData();await x.started(2);x.gates[1].resolve({data:wallet(A,200),error:null});await fresh;x.gates[0].resolve({data:null,error:{message:'old failure'}});await old;assert.equal(x.c.state.dashBalance,200);assert.equal(x.c.state.walletLoadState,'ready');assert.equal(x.c.state.historyLoadState,'ready');});
const helpers=source.slice(source.indexOf('let accountLoadEpoch ='),source.indexOf('function setDashboardLoadState('));
for(const [name,method,service,stateName,field,render] of [
 ['cards','loadUserVirtualCards','ensureUserVirtualCards','virtualCardState','cards','renderVirtualCard'],
 ['savings','loadUserSavingsVaults','getSavingsVaults','mideSaveState','vaults','renderMideSaveVaults'],
 ['payroll','loadBusinessPayrollHistory','getPayrollHistory','payrollState','runs','renderPayrollHistory']
]) test(name+' rejects a late response after account change',async()=>{
 const gate=deferred();let rendered=0;
 const start=source.indexOf('  async function '+method+'('),end=source.indexOf('  window.'+method+' =',start);
 const c={state:{user:{id:A}},window:{MidePayDB:{[service]:()=>gate.promise}},[stateName]:{userId:A,[field]:[{id:'original'}]},[render]:()=>rendered++,normalizeCardRow:r=>r,getCardsForActiveCurrency:()=>[],resetVirtualCardState(){}};
 vm.createContext(c);vm.runInContext(helpers+source.slice(start,end)+';this.load='+method,c);
 const pending=c.load(A);c.state.user={id:B};c[stateName][field]=[{id:'bob'}];gate.resolve([{id:'alice'}]);await pending;
 assert.equal(c[stateName][field][0].id,'bob');assert.equal(rendered,0);
});
test('executive result from the old account cannot grant the new account its role',async()=>{
 const gates=[];const start=source.indexOf('let _isExecutiveVerified ='),end=source.indexOf('async function updateExecutiveNavButtons(',start);
 const c={state:{user:{id:A,role:'user'}},window:{MidePayDB:{isConfigured:()=>true,client:{},isUserExecutive:id=>{const g=deferred();gates.push({id,...g});return g.promise;}}},console};
 vm.createContext(c);vm.runInContext(helpers+source.slice(start,end),c);
 const old=c.checkExecutiveRoleFromDatabase();await Promise.resolve();c.state.user={id:B,role:'user'};
 const fresh=c.checkExecutiveRoleFromDatabase();await Promise.resolve();assert.equal(gates[0].id,A);assert.equal(gates[1].id,B);
 gates[0].resolve(true);assert.equal(await old,false);assert.equal(c.state.user.role,'user');
 gates[1].resolve(false);assert.equal(await fresh,false);assert.equal(c.state.user.role,'user');
});
test('logout invalidation blocks pending completion even when the same user signs in again',async()=>{
 const x=harness(),pending=x.c.loadDashboardData();await x.started(1);x.c.invalidateAccountLoads();x.c.state.user={id:A};x.c.state.dashBalance=350;
 x.gates[0].resolve({data:wallet(A,100),error:null});await pending;assert.equal(x.c.state.dashBalance,350);
});
test('startup restore cannot resurrect an account after logout',async()=>{
 const gate=deferred();let restored=0;const start=source.indexOf('    const restoreEpoch ='),end=source.indexOf('\n  // 5b.',start);
 const c={state:{user:null},localStorage:{getItem:()=> 'same-marker'},window:{MidePayDB:{getCurrentUser:()=>gate.promise}},console:{warn(){}},saveAccountToRegistry:()=>restored++};vm.createContext(c);
 vm.runInContext(helpers+'function startRestore(){'+source.slice(start,end).replace(/\n  }\s*$/,'')+'}\nstartRestore();',c);
 c.invalidateAccountLoads();gate.resolve({id:A,email_confirmed_at:'yes'});await Promise.resolve();await Promise.resolve();assert.equal(restored,0);assert.equal(c.state.user,null);
});
test('pending verified-login provisioning cannot recreate a logged-out session',async()=>{
 const gate=deferred();let stored=0;const start=source.indexOf('  async function completeVerifiedUserSession('),end=source.indexOf('  if (otpVerifyForm)',start);
 const c={state:{},window:{MidePayDB:{ensureProfileAndWallet:()=>gate.promise,recordVerifiedLoginSession:()=>{throw Error('stale login advanced')}}},saveAccountToRegistry:()=>stored++};vm.createContext(c);vm.runInContext(helpers+source.slice(start,end)+';this.complete=completeVerifiedUserSession;',c);
 const pending=c.complete({id:A});c.invalidateAccountLoads();gate.resolve({});assert.equal(await pending,false);assert.equal(stored,0);assert.equal(c.state.user,undefined);
});
