(() => {
  const $ = selector => document.querySelector(selector);
  const query = $('#query'), film = $('#film'), count = $('#count');
  const cards = [...document.querySelectorAll('#people > li')];
  const dialog = $('dialog'), copy = $('.copy');
  const params = new URL(location.href).searchParams;
  const normalize = text => text.toLowerCase().replace(/[’']/g, '').trim();
  query.value = params.get('q') || '';
  film.value = params.get('film') || '';
  if (film.selectedIndex < 0) film.selectedIndex = 0;

  function filter() {
    const terms = normalize(query.value).split(/\s+/);
    let matches = 0;
    for (const card of cards) {
      const names = normalize(card.dataset.names);
      const stories = card.querySelector('template').content.querySelectorAll('.story');
      const story = [...stories].find(s => !film.value || s.dataset.page === film.value);
      card.hidden = !story || !terms.every(term => names.includes(term));
      if (card.hidden) continue;
      matches++;
      card.querySelector('strong').textContent = story.querySelector('h2').textContent;
      card.querySelector('.portrait').href = story.dataset.profile;
      const image = card.querySelector('img');
      if (image.getAttribute('src') !== story.dataset.photo) image.src = story.dataset.photo;
    }
    $('#empty').hidden = matches !== 0;
    count.textContent = matches + ' ' + (matches === 1 && document.documentElement.lang === 'en' ? 'portrait' : count.dataset.unit);
    const url = new URL(location.href);
    for (const [key, value] of [['q', query.value], ['film', film.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(null, '', url);
    film.dispatchEvent(new Event('portraits-filtered'));
  }

  function show(slug) {
    for (const button of copy.querySelectorAll('.chapters button')) {
      button.setAttribute('aria-pressed', String(button.dataset.film === slug));
    }
    for (const story of copy.querySelectorAll('.story')) {
      story.hidden = story.dataset.page !== slug;
      story.querySelector('h2').id = story.hidden ? '' : 'person-name';
      if (!story.hidden) $('.picture img').src = story.dataset.photo;
    }
  }

  if (dialog.showModal) {
    $('#people').addEventListener('click', event => {
      const link = event.target.closest('.portrait');
      if (!link || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      copy.replaceChildren(link.parentElement.querySelector('template').content.cloneNode(true));
      $('.picture').replaceChildren(link.querySelector('img').cloneNode());
      show(film.value || copy.querySelector('.chapters button').dataset.film);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    copy.addEventListener('click', event => {
      if (event.target.dataset.film) show(event.target.dataset.film);
    });
    $('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }
  $('#clear').addEventListener('click', () => {
    query.value = film.value = '';
    filter();
    query.focus();
  });
  query.addEventListener('input', filter);
  film.addEventListener('change', filter);
  $('.tools').hidden = false;
  filter();
})();
