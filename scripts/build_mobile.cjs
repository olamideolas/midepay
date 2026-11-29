/** Bundle approved staging assets locally inside the Android app. Never load a remote server URL. */
const fs=require('node:fs'),path=require('node:path');
const {prepare}=require('./prepare_staging_preview');
const ROOT=path.resolve(__dirname,'..'),MOBILE=path.join(ROOT,'mobile');
function buildMobile(config=JSON.parse(fs.readFileSync(path.join(MOBILE,'staging.config.json'),'utf8'))){
 if(config.url!=='https://ajbhsmcosxgymrtawlmd.supabase.co'||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey||''))throw Error('Approved staging publishable configuration required');
 const stage=path.join(MOBILE,'.stage'),out=path.join(MOBILE,'www');
 prepare({url:config.url,key:config.publishableKey,output:stage});fs.mkdirSync(out,{recursive:true});
 const excluded=new Set(['api','package.json','build.js','vercel.json','sw.js','test-payout.html','test-payout.js','test-payout.css']);
 const files=[];
 function copy(dir,rel=''){for(const item of fs.readdirSync(dir,{withFileTypes:true})){if(item.name.startsWith('.')||(!rel&&excluded.has(item.name)))continue;const r=path.join(rel,item.name),src=path.join(dir,item.name),dest=path.join(out,r);if(item.isDirectory()){fs.mkdirSync(dest,{recursive:true});copy(src,r)}else{fs.copyFileSync(src,dest);files.push(r.replaceAll('\\','/'));}}}copy(stage);
 fs.writeFileSync(path.join(out,'config.js'),'window.MIDEPAY_SUPABASE_CONFIG = '+JSON.stringify({ENV:'production',FINANCIAL_RPCS_LIVE:false,TEST_PAYSTACK_CHECKOUT:false,NATIVE_DEMO:true,url:config.url,anonKey:config.publishableKey},null,2)+';\n');
 let html=fs.readFileSync(path.join(out,'index.html'),'utf8').replace('width=device-width, initial-scale=1.0','width=device-width, initial-scale=1.0, viewport-fit=cover').replace('</head>',`  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://ajbhsmcosxgymrtawlmd.supabase.co wss://ajbhsmcosxgymrtawlmd.supabase.co; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'">
</head>`).replace('</head>','  <link rel="stylesheet" href="mobile.css">\n</head>');
 fs.writeFileSync(path.join(out,'index.html'),html);fs.copyFileSync(path.join(MOBILE,'mobile.css'),path.join(out,'mobile.css'));files.push('mobile.css');
 fs.writeFileSync(path.join(out,'mobile-build.json'),JSON.stringify({environment:'staging',paymentsEnabled:false,bundled:true,files:files.sort()},null,2)+'\n');
 return{output:out,files:files.length,environment:'staging',paymentsEnabled:false};
}
module.exports={buildMobile};if(require.main===module)console.log(JSON.stringify(buildMobile()));
