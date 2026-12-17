(() => {
  const bar = document.getElementById('discover');
  if (!bar || !window.HTMLDialogElement?.prototype.showModal) return;
  const lang = document.documentElement.lang;
  const t = {
    en: {
      listen:'Listen to', next:'Next story', prev:'Previous', finish:'You heard all the stories!', again:'Listen again',
      more:'More in this chapter', together:'In the same scene', auto:'Play the next story automatically',
      find:'Can you find', hint:'Show a hint', retry:'Try another portrait.', yes:'You found', another:'Play again',
      close:'Close', story:'Story', fallback:'This story is in English.', choices:'Choose a portrait',
      few:'Show more characters to play.', printError:'Could not load the cards. Try again.'
    },
    id: {
      listen:'Dengarkan kisah', next:'Kisah berikutnya', prev:'Sebelumnya', finish:'Semua kisah sudah kamu dengarkan!', again:'Dengarkan lagi',
      more:'Tokoh lain dalam pasal ini', together:'Dalam adegan yang sama', auto:'Putar kisah berikutnya secara otomatis',
      find:'Bisakah kamu menemukan', hint:'Lihat petunjuk', retry:'Coba pilih gambar lain.', yes:'Kamu menemukan', another:'Main lagi',
      close:'Tutup', story:'Kisah', fallback:'Kisah ini dalam bahasa Inggris.', choices:'Pilih gambar',
      few:'Tampilkan lebih banyak tokoh untuk bermain.', printError:'Kartu gagal dimuat. Coba lagi.'
    },
    ne: {
      listen:'कथा सुन्नुहोस्', next:'अर्को कथा', prev:'अघिल्लो कथा', finish:'सबै कथा सुनिसक्नुभयो!', again:'फेरि सुन्नुहोस्',
      more:'यस अध्यायका अरू पात्रहरू', together:'एउटै दृश्यमा', auto:'अर्को कथा आफैँ चलाउनुहोस्',
      find:'चिन्न सक्नुहुन्छ', hint:'सङ्केत हेर्नुहोस्', retry:'अर्को तस्बिर छान्नुहोस्।', yes:'सही उत्तर', another:'फेरि खेलौँ',
      close:'बन्द गर्नुहोस्', story:'कथा', fallback:'यो परिचय अङ्ग्रेजीमा छ।', choices:'तस्बिर छान्नुहोस्',
      few:'खेल्नका लागि थप पात्रहरू देखाउनुहोस्।', printError:'कार्ड लोड भएन। फेरि प्रयास गर्नुहोस्।'
    }
  }[lang];
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  function button(text, fn, cls='') {
    const b = el('button',cls,text);
    b.type = 'button';
    b.onclick = fn;
    return b;
  }
  function photo(item) {
    const image = el('img');
    image.src = item.image;
    image.alt = '';
    return image;
  }
  const film = document.querySelector('#film');
  const cards = [...document.querySelectorAll(film ? '#people > li' : '.cast-grid > a')];
  const records = cards.flatMap(card => {
    const panels = film ? [...card.querySelector('template').content.querySelectorAll('.story')] :
      [document.getElementById(card.hash.slice(1))];
    return panels.map(panel => {
      const watch = panel.querySelector('a.watch-person');
      const audio = panel.querySelector('profile-audio');
      const bio = panel.querySelector('p');
      return {
        card, panel, watch, name:panel.querySelector('h2,h3').textContent,
        image:panel.dataset.photo || panel.querySelector('img').src,
        page:panel.dataset.page || location.pathname,
        chapter:film ? [...film.options].find(o=>o.value===panel.dataset.page).textContent : document.querySelector('h1').textContent,
        sources:{...audio.dataset}, text:bio.textContent, language:bio.lang || lang,
        refs:[...panel.querySelectorAll('.passage span,.cast-refs span')].map(n=>n.textContent).join(' · ')
      };
    });
  });
  const list = () => cards.filter(c=>!c.hidden).map(card =>
    records.find(r=>r.card===card && (!film?.value || r.page===film.value)));
  const chapter = item => records.filter(r=>r.page===item.page);
  const unique = (items,key) => [...new Map(items.slice().reverse().map(r=>[key(r),r])).values()].reverse();
  const random = array => {
    const copy = array.slice();
    for (let i=copy.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  };

  const dialog = el('dialog','discovery');
  dialog.setAttribute('aria-labelledby','discovery-title');
  const close = button('×',()=>dialog.close(),'discovery-close');
  close.setAttribute('aria-label',t.close);
  const body = el('div','discovery-body');
  dialog.append(close,body);
  document.body.append(dialog);
  const stop = () => document.dispatchEvent(new Event('story-stop'));
  function open() {
    stop();
    document.querySelectorAll('video,audio').forEach(media=>media.pause());
    const fresh = !dialog.open;
    if (fresh) dialog.showModal();
    dialog.scrollTop=0;
    if (fresh || !dialog.contains(document.activeElement)) close.focus({preventScroll:true});
  }
  dialog.addEventListener('close',()=>body.replaceChildren());
  dialog.addEventListener('click', e=>{if(e.target===dialog)dialog.close()});
  window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close()});
  function heading(name) {
    const title=el('h2','',name);
    title.id='discovery-title';
    title.setAttribute('aria-live','polite');
    return title;
  }
  function playerFor(item) {
    const player = el('profile-audio');
    Object.assign(player.dataset,item.sources);
    return player;
  }
  function watchLink(item) {
    const a=item.watch.cloneNode(true);
    a.onclick=()=>{
      dialog.close();
      document.querySelector('dialog[open]')?.close();
    };
    return a;
  }

  // Shared roles can have one biography. Keep the selected portrait for that story.
  function listen(pool, first, voice, continuous) {
    let current=first, language=voice;
    const toggle=el('input');
    toggle.type='checkbox';
    toggle.checked=continuous;
    const autoplay=el('label','autonext',t.auto);
    autoplay.prepend(toggle);
    function render(item) {
      current=item;
      stop();
      const sequence=unique(pool.filter(r=>r.sources[language]),r=>r.sources[language]);
      const index=sequence.findIndex(r=>r.sources[language]===item.sources[language]);
      const count=el('div','story-count',t.story+' '+(index+1)+' / '+sequence.length);
      const player=playerFor(item);
      const status=el('div','story-status');
      status.setAttribute('role','status');
      const previous=button('‹ '+t.prev,()=>render(sequence[index-1]));
      previous.disabled=index===0;
      const last=index===sequence.length-1;
      const next=button(last?t.again:t.next+' ›',()=>render(sequence[last?0:index+1]),'primary');
      const controls=el('div','story-nav');
      controls.append(previous,next);
      const portrait=photo(item);
      portrait.className='story-image';
      const bio=el('p','story-bio',item.text);
      bio.lang=item.language;
      const caption=el('small','story-chapter',item.chapter);
      body.replaceChildren(count,portrait,heading(item.name),caption,player,controls,autoplay,status);
      if (item.language!==lang) body.append(el('small','',t.fallback));
      body.append(bio,el('p','story-refs',item.refs),watchLink(item));
      open();
      player.choice.value=language;
      player.choice.addEventListener('change',()=>{
        language=player.choice.value;
        render(current);
      });
      player.addEventListener('story-ended',()=>{
        if (!dialog.open || !toggle.checked) return;
        if (last) status.textContent=t.finish;
        else render(sequence[index+1]);
      });
      player.toggle();
    }
    render(first);
  }

  function find(pool, last) {
    stop();
    const options=random(unique(unique(pool,r=>r.image),r=>r.name));
    if (options.length<2) return;
    const target=options.find(r=>r!==last) || options[0];
    const choices=random([target,...options.filter(r=>r!==target).slice(0,2)]);
    const feedback=el('p','story-status');
    feedback.setAttribute('role','status');
    const hint=photo(target);
    hint.className='hint-picture';
    hint.hidden=true;
    const show=button(t.hint,()=>{hint.hidden=false;show.hidden=true});
    const answers=el('div','portrait-choices');
    const player=playerFor(target);
    const again=button(t.another+' ›',()=>find(pool,target),'primary');
    again.hidden=true;
    for(const item of choices){
      const choice=button('',()=>{
        if(item!==target){
          choice.classList.add('tried');
          choice.disabled=true;
          feedback.textContent=t.retry;
          hint.hidden=false;
          show.hidden=true;
          return;
        }
        for(const b of answers.children) b.disabled=true;
        choice.classList.add('correct');
        feedback.textContent='✓ '+t.yes+' · '+target.name;
        hint.hidden=show.hidden=true;
        again.hidden=false;
        body.append(watchLink(target));
        again.focus({preventScroll:true});
      });
      choice.setAttribute('aria-label',item.name);
      choice.append(photo(item));
      answers.append(choice);
    }
    body.replaceChildren(el('div','story-count',t.find+'…'),heading(target.name),
      el('p','',t.choices),answers,feedback,show,hint,player,again);
    if (target.language!==lang) body.insertBefore(el("small","",t.fallback),player);
    open();
  }

  function follow(item) {
    const pool=chapter(item);
    const others=pool.filter(r=>r!==item);
    if (!others.length) return;
    const scene=others.filter(r=>item.watch.dataset.at && r.watch.dataset.at===item.watch.dataset.at);
    const related=el('div','related-people');
    related.append(el('strong','',scene.length?t.together:t.more));
    const row=el('div');
    const start=pool.indexOf(item);
    const neighbors=scene.length?scene:pool.slice(start+1).concat(pool.slice(0,start));
    for(const neighbor of neighbors.slice(0,3)){
      const a=el('a');
      a.href=neighbor.panel.dataset.profile || '#'+neighbor.panel.id;
      const img=photo(neighbor);
      img.loading='lazy';
      a.append(img,el('span','',neighbor.name));
      row.append(a);
    }
    related.append(row);
    const next=button(t.next+' ›',null,'more-story');
    next.dataset.after=item.watch.getAttribute('href');
    const refs=item.panel.querySelector('.passage,.cast-refs');
    refs.after(related);
    if (pool.some(r=>r.sources.en!==item.sources.en)) refs.after(next);
  }
  // Profile templates are cloned by the directory, so handle these buttons by delegation.
  document.addEventListener('click',e=>{
    const b=e.target.closest('.more-story');
    if (!b) return;
    const item=records.find(r=>r.watch.getAttribute('href')===b.dataset.after);
    const voice=b.parentElement.querySelector('profile-audio select').value;
    const pool=chapter(item).filter(r=>r.sources[voice]);
    const i=pool.indexOf(item);
    const next=pool.slice(i+1).concat(pool.slice(0,i)).find(r=>r.sources[voice]!==item.sources[voice]);
    if (next) listen(pool,next,voice,false);
  });
  for (const item of records) follow(item);

  const speakers=cards.map(card=>{
    const b=button('',()=>{
      const pool=list();
      const item=pool.find(r=>r.card===card);
      listen(pool,item,item.sources[lang]?lang:'en',false);
    },'portrait-speaker');
    b.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/></svg>';
    if (film) card.append(b);
    else {
      const tile=el('div','portrait-tile');
      card.replaceWith(tile);
      tile.append(card,b);
    }
    return b;
  });
  const play=bar.querySelector('[data-playlist]');
  const game=bar.querySelector('[data-find]');
  const print=bar.querySelector('[data-cards]');
  function refresh() {
    const pool=list();
    bar.hidden=!pool.length;
    game.disabled=unique(pool,r=>r.name).length<2 || unique(pool,r=>r.image).length<2;
    game.title=game.disabled?t.few:'';
    pool.forEach(item=>{
      const b=speakers[cards.indexOf(item.card)];
      b.title=t.listen+' · '+item.name;
      b.setAttribute('aria-label',b.title);
    });
  }
  film?.addEventListener('portraits-filtered',refresh);
  refresh();
  if (location.hash==='#discover') bar.scrollIntoView({block:'start'});
  play.onclick=()=>{
    const pool=list();
    const first=pool.find(r=>r.sources[lang]) || pool[0];
    listen(pool,first,first.sources[lang]?lang:'en',true);
  };
  game.onclick=()=>find(list());

  // Build only the selected cards, and only when a printout is requested.
  print.onclick=async()=>{
    stop();
    const sheet=el('section','portrait-print');
    const images=[];
    for (const item of list()) {
      const card=el('article');
      const image=photo(item);
      images.push(image);
      const bio=el('p','',item.text);
      bio.lang=item.language;
      card.append(image,el('h2','',item.name),el('small','',item.chapter));
      if (item.language!==lang) card.append(el('div','',t.fallback));
      card.append(bio,el('strong','',item.refs));
      sheet.append(card);
    }
    print.disabled=true;
    document.body.append(sheet);
    try {
      await Promise.all(images.map(img=>img.decode()));
      window.print();
    } catch {
      print.textContent=t.printError;
    } finally {
      sheet.remove();
      print.disabled=false;
    }
  };
})();
