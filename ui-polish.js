/** Accessible presentation behavior. Does not change authentication or financial permissions. */
(function(){
 'use strict';
 const overlays=Array.from(document.querySelectorAll('.modal-overlay'));
 let active=null,returnFocus=null;
 const visible=()=>overlays.filter(el=>!el.classList.contains('hidden')&&el.getClientRects().length)
  .sort((a,b)=>(parseInt(getComputedStyle(a).zIndex)||0)-(parseInt(getComputedStyle(b).zIndex)||0)).at(-1)||null;
 const controls=el=>Array.from(el.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]'))
  .filter(node=>node.tabIndex>=0&&node.getClientRects().length);
 function refreshDialog(){
  const next=visible();if(next===active)return;
  if(!active&&next)returnFocus=document.activeElement;
  active=next;
  if(next){
   const box=next.querySelector('.modal-box')||next;box.setAttribute('tabindex','-1');
   requestAnimationFrame(()=>{if(active!==next)return;const field=next.querySelector('input:not([type="hidden"]):not([disabled])');(field||controls(next)[0]||box).focus({preventScroll:true})});
  }else if(returnFocus?.isConnected&&returnFocus.getClientRects().length){returnFocus.focus({preventScroll:true});returnFocus=null;}
 }
 const observer=new MutationObserver(refreshDialog);overlays.forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['class']}));
 document.addEventListener('keydown',event=>{
  if(!active)return;
  if(event.key==='Tab'){
   const list=controls(active);if(!list.length){event.preventDefault();return;}
   const first=list[0],last=list.at(-1);
   if(event.shiftKey&&(document.activeElement===first||!active.contains(document.activeElement))){event.preventDefault();last.focus()}
   else if(!event.shiftKey&&(document.activeElement===last||!active.contains(document.activeElement))){event.preventDefault();first.focus()}
  }
  if(event.key==='Escape'&&!active.classList.contains('modal-mandatory-lock')&&!active.querySelector('.loading')){
   const close=active.querySelector('.modal-close-btn:not([disabled])');if(close){event.preventDefault();close.click()}
  }
 });
 const preview=window.MIDEPAY_SUPABASE_CONFIG?.url==='https://ajbhsmcosxgymrtawlmd.supabase.co';
 if(preview){
  const upgrade=document.getElementById('btn-submit-tier3-upgrade');if(upgrade){upgrade.disabled=true;upgrade.textContent='Identity checks are coming later';}
  const send=document.getElementById('modal-send-money');
  if(send){
   send.classList.add('test-wallet-transfer');
   const badge=send.querySelector('#send-step-form .badge-emerald-sm');if(badge)badge.textContent='Test wallet transfer';
   const grid=send.querySelector('#popular-banks-grid');
   if(grid){
    grid.querySelectorAll('[data-bank]').forEach(button=>{if(button.dataset.bank!=='MidePay'){button.disabled=true;button.hidden=true;button.title='External bank transfers are unavailable';}});
    const label=grid.parentElement.querySelector('.form-label');if(label)label.textContent='Send to a MidePay wallet';
    const note=document.createElement('p');note.className='transfer-availability-note';note.textContent='External bank transfers are unavailable in this preview. Use another MidePay test wallet.';grid.after(note);
   }
   const destination=send.querySelector('#send-destination');
   if(destination){
    Array.from(destination.options).forEach(option=>{if(option.dataset.bankCode!=='MIDEPAY'){option.disabled=true;option.textContent+=' — unavailable';}else{option.textContent=option.value==='MidePay'?'MidePay test wallet (wallet ID or @tag)':'MidePay tag (@username)';}});
    destination.value='MidePay';
    const label=send.querySelector('label[for="send-destination"]');if(label)label.textContent='Recipient type';
   }
   const recipientLabel=send.querySelector('label[for="send-recipient"]');if(recipientLabel)recipientLabel.textContent='Recipient wallet ID, @tag, email or phone';
  }
 }
 const retry=document.getElementById('dashboard-data-retry');
 if(retry)retry.addEventListener('click',async()=>{if(retry.disabled)return;retry.disabled=true;try{await window.loadDashboardData();}finally{retry.disabled=false;}});
 refreshDialog();
})();

/* Presentation-only section navigation. Existing buttons retain all account and permission checks. */
(function(){
 'use strict';
 const dashboard=document.getElementById('view-dashboard');
 const container=dashboard?.querySelector('.dashboard-container');
 if(container&&!document.getElementById('wallet-section-nav')){
  const nav=document.createElement('nav');nav.id='wallet-section-nav';nav.className='workspace-nav';nav.setAttribute('aria-label','Wallet navigation');
  const icons={Wallet:'<path d="M3 9h18v11H3zM3 9V5h14v4M16 13h5v4h-5z"/>',Activity:'<path d="M4 5h16M4 12h10M4 19h16"/><circle cx="19" cy="12" r="2"/>',Cards:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 10h20M6 15h4"/>',Tools:'<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/>'};
  for(const label of ['Wallet','Activity','Cards','Tools']){
   const button=document.createElement('button');button.type='button';button.setAttribute('aria-label',label==='Cards'?'Open card preview':'Go to '+label.toLowerCase());
   button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[label]+'</svg><span>'+label+'</span>';
   if(label==='Wallet')button.setAttribute('aria-current','page');
   button.addEventListener('click',()=>{
    if(dashboard.classList.contains('dashboard-pin-locked'))return;
    if(label==='Cards'){document.getElementById('qa-card')?.click();return;}
    nav.querySelectorAll('button').forEach(b=>b.removeAttribute('aria-current'));button.setAttribute('aria-current','page');
    const target=label==='Activity'?dashboard.querySelector('.dash-tx-card'):label==='Tools'?dashboard.querySelector('.dash-quick-section'):dashboard.querySelector('.dashboard-header-bar');
    target?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
   });nav.append(button);
  }container.append(nav);
 }
 document.querySelectorAll('.auth-page-wrapper').forEach(wrapper=>{
  const aside=document.createElement('aside');aside.className='auth-editorial';
  aside.innerHTML='<span class="editorial-eyebrow">A little more everyday ease</span><h2>A fresh perspective<br>on your money.</h2><p>One clear space for your wallet and the things you want to do next.</p><ol><li>Create your account</li><li>Verify your email</li><li>Explore your test wallet</li></ol><p>Demo environment. No real money or live bank transfers.</p>';
  wrapper.prepend(aside);
 });
})();
