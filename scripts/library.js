(() => {
  const id = document.documentElement.lang === 'id';
  const ne = document.documentElement.lang === 'ne';
  const menu = document.querySelector('.site-menu');
  if (menu) {
    menu.hidden = false;
    const setMenu = open => menu.setAttribute('aria-expanded', String(open));
    menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
    document.querySelector('#main-navigation').onclick = () => setMenu(false);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menu.focus();
      }
    });
  }
  function followBookmark() {
    const anchor = location.hash.slice(1);
    if (!anchor) return;
    const chapter = document.getElementById(anchor);
    if (chapter?.matches('details.chapter')) chapter.open = true;
    if (chapter) return;
    for (const group of document.querySelectorAll('[data-info]')) {
      if (group.dataset.anchors.split(' ').includes(anchor)) {
        location.replace((ne ? '/ne/' : id ? '/id/' : '/') + group.dataset.info + location.search + location.hash);
        return;
      }
    }
  }
  followBookmark();
  addEventListener('hashchange', followBookmark);
  // Profile controls may be cloned from a template after the dialog opens.
  function enable(root) {
    for (const button of root.querySelectorAll('[data-copy]')) button.hidden = false;
  }
  enable(document);
  for (const template of document.querySelectorAll('template')) enable(template.content);
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const box = button.closest('.share');
    const status = box.querySelector('[role=status]');
    try {
      await navigator.clipboard.writeText(box.dataset.url);
      status.textContent = ne ? 'लिङ्क प्रतिलिपि भयो' : id ? 'Tautan disalin' : 'Link copied';
    } catch {
      const input = document.createElement('input');
      input.readOnly = true;
      input.value = box.dataset.url;
      input.setAttribute('aria-label', ne ? 'यो लिङ्क प्रतिलिपि गर्नुहोस्' : id ? 'Salin tautan ini' : 'Copy this link');
      status.replaceChildren(input);
      input.select();
    }
  });
})();
