(() => {
  const key = 'hlm-language';
  const page = location.pathname.replace(/^\/(?:id|ne)(?=\/|$)/,'') || '/';
  const current = document.documentElement.lang;
  const param = new URLSearchParams(location.search);
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  const explicit = param.get('lang');
  if (['en','id','ne'].includes(explicit)) {
    choice = explicit;
    try { localStorage.setItem(key, choice);
      param.delete('lang');
      history.replaceState(null, '', location.pathname + (param.size ? '?' + param : '') + location.hash);
    } catch {}
  }
  function manual(e) {
    const link = e.target.closest('[data-hlm-lang]');
    if (!link) return;
    e.preventDefault();
    const lang = link.dataset.hlmLang;
    const url = new URL(location.href);
    url.pathname = (lang === 'en' ? '' : '/' + lang) + page;
    url.searchParams.set('lang',lang);
    location.assign(url);
  }
  document.addEventListener('click', manual);
  // A localized link always opens in the requested language.
  if (current !== 'en' || choice === 'en') return;
  if (choice === 'ne') return location.replace('/ne' + page + location.search + location.hash);
  let interacted = false;
  for (const evt of ['pointerdown','keydown','touchstart','wheel'])
    addEventListener(evt, () => {interacted=true}, {once:true,passive:true});
  function showIndonesian() {
    if (!interacted && current === 'en') location.replace('/id' + page + location.search + location.hash);
  }
  if (choice === 'id') return showIndonesian();
  let region;
  try { region = sessionStorage.getItem('hlm-country-default'); } catch {}
  if (region === 'id') return showIndonesian();
  if (region === 'en') return;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3200);
  fetch('/cdn-cgi/trace',{cache:'no-store',credentials:'omit',signal:controller.signal})
    .then(r=>r.ok?r.text():'').then(text=>{
      const country = text.match(/^loc=([A-Z]{2})\s*$/m)?.[1];
      if (!country) return;
      try {sessionStorage.setItem('hlm-country-default',country==='ID'?'id':'en')} catch {}
      if (country === 'ID') showIndonesian();
    }).catch(()=>{}).finally(()=>clearTimeout(timer));
})();
