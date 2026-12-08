
(function(){
  const normalizeCirrusConnectName=()=>{
    if(!document.getElementById('zk-cirrusconnect-casing')){
      const style=document.createElement('style');
      style.id='zk-cirrusconnect-casing';
      style.textContent='.zk-cirrusconnect-name,.zk-cirrusdcs-name{text-transform:none!important}';
      document.head.appendChild(style);
    }
    const consoleTitle=document.querySelector('.cc-console-top');
    if(consoleTitle)consoleTitle.innerHTML='<i></i><span class="zk-cirrusconnect-name">CirrusConnect</span> &middot; Partner Operations';
    const flowLabel=document.querySelector('.cc-flow-tag');
    if(flowLabel)flowLabel.innerHTML='Ultima <em>&harr;</em> <span class="zk-cirrusconnect-name">CirrusConnect</span> <em>&harr;</em> Your Platform';
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach((node)=>{
      const parent=node.parentElement;
      if(!parent||parent.closest('script,style'))return;
      const value=node.nodeValue;
      const matcher=/\bCIRRUSCONNECT\b|\bCirrusconnect\b|\bCirrusConnect\b|\bCIRRUSDCS\b|\bCirrusdcs\b|\bCirrusDCS\b/g;
      if(!matcher.test(value))return;
      matcher.lastIndex=0;
      const fragment=document.createDocumentFragment();
      let index=0;
      value.replace(matcher,(match,offset)=>{
        fragment.append(document.createTextNode(value.slice(index,offset)));
        const name=document.createElement('span');
        const isCirrusDCS=/dcs/i.test(match);
        name.className=isCirrusDCS?'zk-cirrusdcs-name':'zk-cirrusconnect-name';
        name.textContent=isCirrusDCS?'CirrusDCS':'CirrusConnect';
        fragment.append(name);
        index=offset+match.length;
        return match;
      });
      fragment.append(document.createTextNode(value.slice(index)));
      node.replaceWith(fragment);
    });
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',normalizeCirrusConnectName);else normalizeCirrusConnectName();
  const KEY='zkwfm_cookie_preferences_v1';
  const defaults={necessary:true,analytics:false,marketing:false,timestamp:null};
  function load(){try{return Object.assign({},defaults,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){return Object.assign({},defaults);}}
  async function storeConsent(p) {
    try {
      let visitorId;
      try { visitorId=localStorage.getItem('zkwfm_consent_visitor_id'); } catch {}
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(visitorId || '')) {
        visitorId=crypto.randomUUID();
        try { localStorage.setItem('zkwfm_consent_visitor_id',visitorId); } catch {}
      }
      const response=await fetch('/api/cookie-consent', {
        method:'POST', headers:{'Content-Type':'application/json'}, keepalive:true,
        body:JSON.stringify({eventId:crypto.randomUUID(),visitorId,necessary:true,analytics:p.analytics,marketing:p.marketing,timestamp:p.timestamp})
      });
      if (!response.ok) throw new Error('Consent storage unavailable');
      document.dispatchEvent(new CustomEvent('zkconsentstored'));
    } catch {
      console.warn('Cookie preferences saved locally; remote consent storage was unavailable.');
      document.dispatchEvent(new CustomEvent('zkconsentstorageerror'));
    }
  }
  function save(p){p.necessary=true;p.timestamp=new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(p));}catch(e){}window.ZKConsent.preferences=p;document.dispatchEvent(new CustomEvent('zkconsentchange',{detail:p}));void storeConsent(p);}
  window.ZKConsent={preferences:load(),has:function(c){return !!this.preferences[c];},open:function(){openModal();}};
  // Vercel measurement is optional: do not request either script until the
  // visitor has explicitly allowed the Analytics category.
  function loadVercelInsights(){
    if(document.getElementById('zk-vercel-analytics'))return;
    const addScript=(id,src,dataset)=>{
      const script=document.createElement('script');script.id=id;script.src=src;script.defer=true;
      Object.entries(dataset).forEach(([key,value])=>script.dataset[key]=value);
      document.head.appendChild(script);return script;
    };
    const analytics=addScript('zk-vercel-analytics','/_vercel/insights/script.js',{sdkn:'@vercel/analytics/astro',sdkv:'2.0.1',disableAutoTrack:'1'});
    analytics.addEventListener('load',()=>window.va?.('pageview',{route:location.pathname,path:location.pathname}),{once:true});
    addScript('zk-vercel-speed-insights','/_vercel/speed-insights/script.js',{sdkn:'@vercel/speed-insights/astro',sdkv:'2.0.0',route:location.pathname});
  }
  if(window.ZKConsent.preferences.analytics)loadVercelInsights();
  document.addEventListener('zkconsentchange',(event)=>{if(event.detail?.analytics)loadVercelInsights();});
  // Zoho is requested only when a visitor opens a lead form. Its analytics
  // helper is additionally restricted to visitors who allowed Analytics.
  function loadZohoFormResources(){
    document.querySelectorAll('img[data-src]').forEach((image)=>{if(!image.getAttribute('src'))image.src=image.dataset.src;});
    if(!window.ZKConsent.preferences.analytics)return;
    document.querySelectorAll('script[data-zoho-analytics-src]').forEach((placeholder)=>{
      if(placeholder.dataset.loaded)return;
      const script=document.createElement('script');script.src=placeholder.dataset.zohoAnalyticsSrc;script.async=true;
      placeholder.dataset.loaded='true';placeholder.after(script);
    });
  }
  document.addEventListener('zoho:open',loadZohoFormResources);
  new MutationObserver((changes)=>changes.forEach((change)=>{
    const modal=change.target;
    if(modal instanceof Element&&modal.matches('[data-zoho-modal],[data-partner-zoho-modal]')&&modal.getAttribute('aria-hidden')==='false')loadZohoFormResources();
  })).observe(document.body,{subtree:true,attributes:true,attributeFilter:['aria-hidden']});
  function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
  let banner,modal,a,m;
  function closeBanner(){banner.classList.remove('show');}
  function openModal(){const p=load();a.checked=!!p.analytics;m.checked=!!p.marketing;modal.classList.add('show');}
  function closeModal(){modal.classList.remove('show');}
  function init(){
    banner=el('div','zk-consent-banner');
    banner.innerHTML='<div class="zk-consent-inner"><div class="zk-consent-copy"><strong>Your privacy choices</strong><p>We use necessary technologies to operate this website. With your permission, we may also use analytics or marketing technologies. You can accept all technologies, reject non-essential technologies or manage your preferences. <a href="/cookie-policy">Cookie Policy</a></p><div class="zk-consent-actions"></div></div></div>';
    const actions=banner.querySelector('.zk-consent-actions');
    const reject=el('button','zk-consent-reject','Reject Non-Essential');const manage=el('button','zk-consent-manage','Manage Preferences');const accept=el('button','zk-consent-accept','Accept All');
    actions.append(reject,manage,accept);document.body.appendChild(banner);
    modal=el('div','zk-consent-modal');modal.innerHTML='<div class="zk-consent-panel" role="dialog" aria-modal="true" aria-labelledby="zk-consent-title"><h2 id="zk-consent-title">Privacy Preferences</h2><p>Choose which optional technologies may be used. Necessary technologies are always enabled because they support core site functions and preference storage.</p><div class="zk-consent-row"><div><strong>Necessary</strong><small>Required for core website functions and to remember your privacy choices.</small></div><label class="zk-toggle"><input type="checkbox" checked disabled><span class="zk-slider"></span></label></div><div class="zk-consent-row"><div><strong>Analytics</strong><small>Helps understand aggregate site usage and improve content, when analytics tools are enabled.</small></div><label class="zk-toggle"><input id="zk-analytics" type="checkbox"><span class="zk-slider"></span></label></div><div class="zk-consent-row"><div><strong>Marketing</strong><small>Supports campaign measurement or advertising technologies, when enabled.</small></div><label class="zk-toggle"><input id="zk-marketing" type="checkbox"><span class="zk-slider"></span></label></div><div class="zk-consent-footer"><button class="zk-close">Cancel</button><button class="zk-save">Save Preferences</button></div></div>';
    document.body.appendChild(modal);a=modal.querySelector('#zk-analytics');m=modal.querySelector('#zk-marketing');
    reject.onclick=()=>{save({necessary:true,analytics:false,marketing:false});closeBanner();};
    accept.onclick=()=>{save({necessary:true,analytics:true,marketing:true});closeBanner();};manage.onclick=openModal;
    modal.querySelector('.zk-close').onclick=closeModal;modal.querySelector('.zk-save').onclick=()=>{save({necessary:true,analytics:a.checked,marketing:m.checked});closeModal();closeBanner();};
    modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
    document.querySelectorAll('[data-cookie-settings]').forEach(x=>x.addEventListener('click',e=>{e.preventDefault();openModal();}));
    let hasChoice=false;try{hasChoice=!!localStorage.getItem(KEY);}catch(e){}if(!hasChoice)banner.classList.add('show');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  document.querySelectorAll('.zk-drop-menu').forEach((menu)=>{
    const links=[...menu.querySelectorAll('a')];
    const thoughtLeadership=links.find((link)=>link.textContent.trim()==='Thought Leadership');
    const isResourcesMenu=thoughtLeadership||links.some((link)=>/Resource Hub|Product Collateral/.test(link.textContent));
    if(!isResourcesMenu)return;
    links.filter((link)=>/^(Security & Trust|Legal & Privacy|Privacy & Policy)$/.test(link.textContent.trim())).forEach((link)=>link.remove());
    const privacyLink=document.createElement('a');
    privacyLink.href='/legal-privacy';
    privacyLink.textContent='Legal & Privacy';
    if(thoughtLeadership)thoughtLeadership.after(privacyLink);else menu.append(privacyLink);
  });
})();

/* Give legacy pages the same primary navigation as component-based pages. */
(()=>{
  return;
  document.querySelectorAll('.zk-global-header .zk-menu').forEach(nav=>{
    nav.innerHTML=`
      <a href="/workday">Workday Solution</a>
      <a href="/software-partners">Software Partners</a>
      <div class="zk-drop"><a data-nav-trigger="products" href="/ultima-series">Products</a><div class="zk-drop-menu"><a href="/ultima-series">Ultima Series</a><a href="/timetrack">TimeTrack</a><a href="/cirrusconnect">CirrusConnect</a></div></div>
      <a href="/why-zkteco-wfm">Why ZKTeco WFM</a>
      <div class="zk-drop"><a data-nav-trigger="resources" href="/resource-hub">Resource Hub</a><div class="zk-drop-menu"><a href="/product-collaterals">Product Collateral</a><a href="/thought-leadership">Thought Leadership</a><a href="/legal-privacy">Legal &amp; Privacy</a></div></div>
      <a href="/events">Events</a><a href="/support">Support</a><a class="zk-talk" href="/contact">Talk to an Expert</a>`;
  });
})();

/* Mobile navigation: keep the compact header usable with tap-to-expand menus. */
(()=>{
  const enhance=()=>{
    const header=document.querySelector('.zk-global-header');
    const nav=header?.querySelector('.zk-menu');
    const brand=header?.querySelector('.zk-brand');
    if(!header||!nav||!brand||header.querySelector('.zk-mobile-menu-toggle'))return;
    nav.id=nav.id||'zk-primary-navigation';
    const closeSubmenus=()=>nav.querySelectorAll('.zk-drop.zk-mobile-submenu-open').forEach(drop=>{drop.classList.remove('zk-mobile-submenu-open');drop.querySelector('.zk-mobile-submenu-toggle')?.setAttribute('aria-expanded','false');});
    const closeMenu=()=>{header.classList.remove('zk-mobile-menu-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation menu');closeSubmenus();};
    const toggle=document.createElement('button');
    toggle.type='button';toggle.className='zk-mobile-menu-toggle';toggle.setAttribute('aria-label','Open navigation menu');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',nav.id);toggle.innerHTML='<span></span><span></span><span></span>';
    brand.after(toggle);
    toggle.addEventListener('click',()=>{const open=header.classList.toggle('zk-mobile-menu-open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');if(!open)closeSubmenus();});
    nav.querySelectorAll('.zk-drop').forEach(drop=>{
      const link=drop.querySelector(':scope > a');const menu=drop.querySelector(':scope > .zk-drop-menu');
      if(!link||!menu)return;
      const expand=document.createElement('button');expand.type='button';expand.className='zk-mobile-submenu-toggle';expand.setAttribute('aria-label','Show '+link.textContent.trim()+' menu');expand.setAttribute('aria-expanded','false');expand.innerHTML='<span aria-hidden="true"></span>';link.after(expand);
      expand.addEventListener('click',()=>{const open=!drop.classList.contains('zk-mobile-submenu-open');closeSubmenus();drop.classList.toggle('zk-mobile-submenu-open',open);expand.setAttribute('aria-expanded',String(open));expand.setAttribute('aria-label',(open?'Hide ':'Show ')+link.textContent.trim()+' menu');});
    });
    nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{if(window.matchMedia('(max-width: 760px)').matches)closeMenu();}));
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&header.classList.contains('zk-mobile-menu-open')){closeMenu();toggle.focus();}});
    document.addEventListener('click',event=>{if(window.matchMedia('(max-width: 760px)').matches&&!header.contains(event.target))closeMenu();});
    window.addEventListener('resize',()=>{if(!window.matchMedia('(max-width: 760px)').matches)closeMenu();});
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance);else enhance();
})();

/* Repair legacy mojibake in CTA labels without touching script or URL content. */
(()=>{
  const badRight=String.fromCharCode(0x00e2,0x2020,0x2019);
  const badLeft=String.fromCharCode(0x00e2,0x2020,0x0090);
  const badUp=String.fromCharCode(0x00e2,0x2020,0x2018);
  const badDown=String.fromCharCode(0x00e2,0x2020,0x201c);
  const badBoth=String.fromCharCode(0x00e2,0x2020,0x201d);
  const repairs=[
    [badRight,String.fromCharCode(0x2192)],[badLeft,String.fromCharCode(0x2190)],[badUp,String.fromCharCode(0x2191)],[badDown,String.fromCharCode(0x2193)],[badBoth,String.fromCharCode(0x2194)],
    [String.fromCharCode(0x00c2,0x00b7),String.fromCharCode(0x00b7)],
    [String.fromCharCode(0x00c2,0x00a9),String.fromCharCode(0x00a9)],
    [String.fromCharCode(0x00c2,0x00ae),String.fromCharCode(0x00ae)],
    [String.fromCharCode(0x00e2,0x20ac,0x201d),String.fromCharCode(0x2014)],
    [String.fromCharCode(0x00e2,0x20ac,0x201c),String.fromCharCode(0x2013)],
    [String.fromCharCode(0x00e2,0x20ac,0x2122),String.fromCharCode(0x2019)],
    [String.fromCharCode(0x00e2,0x20ac,0x0153),String.fromCharCode(0x201c)],
    [String.fromCharCode(0x00e2,0x20ac,0x009d),String.fromCharCode(0x201d)],
    [String.fromCharCode(0x00e2,0x0153,0x201c),String.fromCharCode(0x2713)]
  ];
  const repair=(root=document)=>{
    const walker=document.createTreeWalker(root.body||root,NodeFilter.SHOW_TEXT);
    let node;
    while(node=walker.nextNode()){
      if(node.parentElement?.closest('script,style,noscript,textarea'))continue;
      let value=node.nodeValue;
      repairs.forEach(([broken,correct])=>{value=value.split(broken).join(correct);});
      if(value!==node.nodeValue)node.nodeValue=value;
    }
  };
  const start=()=>{repair();new MutationObserver(()=>repair()).observe(document.body,{childList:true,subtree:true,characterData:true});};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* The Contact-page headquarters CTA uses the shared, styled Zoho modal. */
(()=>{
  if(!/^\/contact\/?$/.test(location.pathname))return;
  const heroDescription=document.querySelector('.zk-hero p');
  if(heroDescription)heroDescription.textContent='Workday customer, software company or enterprise buyer, we’ll route you to the right team.';
  document.addEventListener('click',(event)=>{
    const trigger=event.target.closest('.zk-section.alt .zk-actions .zk-btn.primary');
    if(!trigger)return;
    event.preventDefault();
    document.dispatchEvent(new CustomEvent('zoho:open',{detail:trigger}));
  });
})();

/* Add the supplied Google Maps location to the Contact-page headquarters card. */
(()=>{
  if(!/^\/contact\/?$/.test(location.pathname))return;
  const card=document.querySelector('.zk-section.alt .zk-card');
  if(!card||card.querySelector('.contact-hq-map'))return;
  const copy=document.createElement('div');
  copy.className='contact-hq-copy';
  while(card.firstChild)copy.append(card.firstChild);
  const contactButton=copy.querySelector('.zk-actions .zk-btn.primary');
  if(contactButton){
    contactButton.textContent='Contact Form';
    contactButton.style.setProperty('color','#201f62','important');
  }
  const map=document.createElement('div');
  map.className='contact-hq-map';
  map.innerHTML='<iframe title="Map showing ZKTeco WFM headquarters in Tampa, Florida" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=27.984623%2C-82.549549&amp;z=17&amp;output=embed"></iframe>';
  const link=document.createElement('a');
  link.className='contact-hq-map-link';
  link.href='https://maps.app.goo.gl/Yq5XRWizXGR9YEsw6';
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.textContent='Open in Google Maps →';
  map.append(link);
  const layout=document.createElement('div');
  layout.className='contact-hq-layout';
  layout.append(copy,map);
  card.append(layout);
})();

/* Standardize local-page bottom CTAs and route them to the shared Home Zoho form. */
(()=>{
  const labels={
    index:'Find Your Solution', workday:'Request a Demo', 'use-cases':'Find Your Solution',
    'customer-stories':"Let's Talk", 'ultima-series':'Find Your Ultima', timetrack:'Request a Demo',
    'why-zkteco-wfm':"Let's Talk",
    'thought-leadership':"Let's Talk",
    support:'Get Support'
  };
  const page=(location.pathname.split('/').filter(Boolean).pop()||'index').replace(/\.html$/,'');
  document.body.classList.add('zk-page-'+page);
  if(page==='cirrusconnect'){
    const platformLabel=document.querySelector('.cc-dataflow .cc-node:last-child h3');
    if(platformLabel)platformLabel.textContent='HCM / WFM Platform';
    const flow=document.querySelector('.cc-flow-tag');
    if(flow)flow.innerHTML='ULTIMA <em>↔</em> CIRRUSCONNECT <em>↔</em> YOUR PLATFORM';
  }
  if(page==='resources'){
    document.querySelectorAll('.zk-card p a').forEach(link=>{
      if(link.querySelector('span'))return;
      const match=link.textContent.trim().match(/^(.*?)(→)$/);
      if(!match)return;
      const arrow=document.createElement('span');
      arrow.setAttribute('aria-hidden','true');
      arrow.textContent=match[2];
      link.replaceChildren(document.createTextNode(match[1].trim()+' '),arrow);
    });
    document.querySelectorAll('.zk-card').forEach(card=>{
      const link=card.querySelector('p a[href]');
      if(!link)return;
      card.tabIndex=0;
      card.setAttribute('role','link');
      const open=()=>{location.href=link.href;};
      card.addEventListener('click',event=>{if(!event.target.closest('a'))open();});
      card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}});
    });
  }
  const zohoCtas={
    'software-partners':'.sp85-final .sp85-btn-primary',
    'why-zkteco-wfm':'.brand-close .btn.primary',
    'thought-leadership':'.close .btn',
    events:'.ev-final .ev-btn.primary',
    support:'main > section:last-of-type .btn.primary'
  };
  const zohoCta=zohoCtas[page];
  if(zohoCta)document.addEventListener('click',(event)=>{const target=event.target.closest(zohoCta);if(!target)return;event.preventDefault();event.stopImmediatePropagation();document.dispatchEvent(new CustomEvent('zoho:open',{detail:target}));},true);
  const label=labels[page];
  if(!label)return;
  let scope=document.querySelector('.cta-section,.tt-final,.brand-close,.cc-final,.sp85-final,.close,.final-cta,body.zk-page-support main>section:last-of-type');
  if(!scope){
    scope=document.createElement('section');
    scope.className='zk-global-bottom-cta';
    scope.innerHTML='<div class="zk-global-bottom-cta__inner"><a class="zk-standard-bottom-cta" href="/?openZohoForm=1#contact" aria-label="Talk to an Expert">Talk to an Expert</a></div>';
    (document.querySelector('.zk-global-footer,footer')||document.body).before(scope);
  }
  if(page==='thought-leadership'){
    const description=scope.querySelector('p');
    if(description)description.innerHTML='<span style="font-size:16px;white-space:nowrap">ZKTeco WFM can evaluate your environment<br>and recommend an appropriate technology<br>and integration approach.</span>';
    const headline=scope.querySelector('h2');
    if(headline&&!scope.querySelector('.zk-cta-eyebrow')){
      const eyebrow=document.createElement('div');
      eyebrow.className='eyebrow zk-cta-eyebrow';
      eyebrow.textContent='THOUGHT LEADERSHIP';
      headline.before(eyebrow);
    }
  }
  const actions=[...scope.querySelectorAll('a.btn,a.zk-btn,a.tt-btn,button.final-cta-button')];
  const primary=actions.find(el=>!el.classList.contains('secondary')&&!el.classList.contains('outline-light'))||actions[0];
  if(!primary)return;
  actions.forEach(el=>{if(el!==primary)el.remove();});
  primary.textContent=label;
  const arrow=document.createElement('span');
  arrow.setAttribute('aria-hidden','true');
  arrow.textContent='→';
  arrow.textContent=String.fromCharCode(0x2192);
  primary.append(arrow);
  primary.classList.add('zk-standard-bottom-cta');
  if(primary.tagName==='A')primary.href='/?openZohoForm=1#contact';
  else primary.setAttribute('data-zoho-form-open','');
})();

/* Use the Resource Hub footer as the shared footer on every page. */
(()=>{
  const standardizeFooter=()=>{
    return;
    const footer=document.querySelector('.zk-global-footer');
    if(!footer||footer.dataset.standardizedFooter)return;
    if(!document.getElementById('zk-standard-footer-style')){
      const style=document.createElement('style');
      style.id='zk-standard-footer-style';
      style.textContent='.zk-global-footer .zk-footer-col h4,.zk-global-footer .zk-footer-col h3{margin-bottom:18px}.zk-global-footer .zk-footer-col a,.zk-global-footer .zk-footer-col .zk-link-disabled{margin-block:12px}';
      document.head.append(style);
    }
    footer.dataset.standardizedFooter='true';
    footer.innerHTML=`
      <div class="zk-footer-shell">
        <div class="zk-footer-grid">
          <div class="zk-footer-brand"><img alt="ZKTeco WFM" class="zk-footer-logo" src="/assets/ZKTecowfm-white-green@4x.png" width="180"><p>The Workforce Data Collection Company.<br>Every Punch Matters.</p></div>
          <div class="zk-footer-col"><h3>Solutions</h3><a href="/workday">Workday Solution</a><a href="/software-partners">Software Partners</a><a href="/use-cases">Use Cases</a><a href="/customer-stories">Customer Stories</a></div>
          <div class="zk-footer-col"><h3>Products</h3><a href="/ultima-series">Ultima Series</a><a href="/timetrack">TimeTrack</a><a href="/cirrusconnect">CirrusConnect</a><a href="/workday#cirrusdcs">CirrusDCS</a></div>
          <div class="zk-footer-col"><h3>Resources</h3><a href="/resource-hub">Resource Hub</a><a href="/product-collaterals">Product Collateral</a><a href="/thought-leadership">Thought Leadership</a><a href="/legal-privacy">Legal &amp; Privacy</a><a href="/security-trust">Security &amp; Trust</a></div>
          <div class="zk-footer-col"><h3>Company</h3><a href="/why-zkteco-wfm">Why ZKTeco WFM</a><a href="/contact">Contact</a><a href="https://zktecowfm.com/careers/">Careers</a><a href="/events">Events</a><a href="/support">Support</a></div>
        </div>
        <div class="zk-footer-bottom"><span>© 2026 ZKTeco WFM. All rights reserved.</span><div class="zk-footer-legal"><a href="/privacy">Privacy &amp; GDPR</a><a href="/cookie-policy">Cookies</a><button type="button" data-cookie-settings>Cookie Preferences</button><a href="/terms">Terms</a><a href="/accessibility">Accessibility</a><a href="/educational-disclaimer">Educational Disclaimer</a></div></div>
      </div>`;
    footer.querySelector('[data-cookie-settings]')?.addEventListener('click',()=>window.ZKConsent?.open());
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',standardizeFooter);else standardizeFooter();
})();


// Escape dismisses an open navigation dropdown without moving focus (WCAG 1.4.13).
(function(){
  const drops=()=>document.querySelectorAll('.zk-drop');
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    drops().forEach(drop=>{if(drop.matches(':hover, :focus-within'))drop.classList.add('is-dismissed');});
  });
  drops().forEach(drop=>{
    const reset=()=>drop.classList.remove('is-dismissed');
    drop.addEventListener('mouseleave',reset);
    drop.addEventListener('focusout',()=>setTimeout(()=>{if(!drop.matches(':focus-within'))reset();},0));
  });
})();

// Contact modal (all pages, whichever script opens it): load the CAPTCHA image, move focus into the dialog and keep Tab inside it.
(function(){
  const modal=document.querySelector('[data-zoho-modal]');
  if(!modal)return;
  const isOpen=()=>modal.getAttribute('aria-hidden')==='false';
  const loadCaptcha=()=>{const captcha=modal.querySelector('[data-src]');if(captcha&&!captcha.getAttribute('src'))captcha.src=captcha.dataset.src||'';};
  const focusFirstField=()=>{
    const field=modal.querySelector('#Company');
    if(!field)return;
    const started=performance.now();
    // The modal fades in with a visibility transition (about 200 ms); a hidden field cannot take focus, so retry every frame until it can.
    const attempt=()=>{
      if(!isOpen()||modal.contains(document.activeElement))return;
      field.focus({preventScroll:true});
      if(document.activeElement!==field&&performance.now()-started<1000)requestAnimationFrame(attempt);
    };
    attempt();
  };
  const sync=()=>{if(!isOpen())return;loadCaptcha();if(!modal.contains(document.activeElement))focusFirstField();};
  new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['aria-hidden']});
  sync();
  document.addEventListener('keydown',event=>{
    if(event.key!=='Tab'||!isOpen())return;
    const focusable=[...modal.querySelectorAll('button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),select:not([disabled]),textarea:not([disabled]),a[href]')].filter(element=>element.offsetParent!==null);
    if(!focusable.length)return;
    const first=focusable[0],last=focusable[focusable.length-1];
    if(!modal.contains(document.activeElement)){event.preventDefault();first.focus();}
    else if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  });
})();

// Privacy Preferences dialog: Escape closes it and focus returns to the control that opened it.
(function(){
  let opener=null;
  document.addEventListener('click',event=>{const trigger=event.target.closest('.zk-consent-manage,[data-cookie-settings]');if(trigger)opener=trigger;},true);
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    const dialog=document.querySelector('.zk-consent-modal.show');
    if(!dialog)return;
    dialog.querySelector('.zk-close')?.click();
    if(opener&&document.contains(opener)&&opener.offsetParent!==null)opener.focus();
  });
})();
