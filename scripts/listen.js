(() => {
  const lang = document.documentElement.lang;
  const words = lang === 'ne'
    ? ['सुन्नुहोस्', 'रोक्नुहोस्', 'फेरि चलाउनुहोस्', 'फेरि सुन्नुहोस्', 'आवाजको भाषा', 'आवाज चल्न सकेन। फेरि प्रयास गर्नुहोस्।', 'लोड हुँदै छ…']
    : lang === 'id'
    ? ['Dengarkan', 'Jeda', 'Lanjutkan', 'Ulangi', 'Bahasa audio', 'Audio tidak dapat diputar. Coba lagi.', 'Memuat…']
    : ['Listen', 'Pause', 'Resume', 'Replay', 'Audio language', 'Unable to play audio. Please try again.', 'Loading…'];
  const speaker = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.5 8a6 6 0 0 1 0 8M18.5 5a10 10 0 0 1 0 14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  const pause = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>';
  let current;
  function stop() {
    if (!current) return;
    const { player, view } = current;
    current = null;
    player.pause();
    player.removeAttribute('src');
    player.load();
    view.state(0);
  }

  class ProfileAudio extends HTMLElement {
    connectedCallback() {
      if (this.button) return;
      this.innerHTML = '<button type="button"></button><select><option lang="en" value="en">English</option><option lang="id" value="id">Indonesia</option></select><span role="status"></span>';
      this.button = this.querySelector('button');
      this.choice = this.querySelector('select');
      this.status = this.querySelector('span');
      this.choice.setAttribute('aria-label', words[4]);
      if (this.dataset.ne) {
        const option = new Option('नेपाली', 'ne');
        option.lang = 'ne';
        this.choice.add(option);
      }
      this.choice.value = this.dataset[lang] ? lang : 'en';
      this.state(0);
      this.button.onclick = () => this.toggle();
      this.choice.onchange = () => {
        if (current?.view === this) stop();
        this.state(0);
      };
    }
    disconnectedCallback() {
      if (current?.view === this) stop();
    }
    state(index) {
      this.button.innerHTML = (index === 1 ? pause : speaker) + words[index];
      this.status.textContent = '';
    }
    toggle() {
      if (current?.view === this) {
        if (!current.player.paused) {
          current.player.pause();
          this.state(2);
          return;
        }
      } else {
        stop();
        const player = new Audio();
        current = {player, view:this};
        const active = () => current?.player === player;
        player.onplaying = () => { if (active()) this.state(1); };
        player.onpause = () => { if (active() && !player.ended) this.state(2); };
        player.onended = () => {
          if (!active()) return;
          stop();
          this.state(3);
          this.dispatchEvent(new Event('story-ended', {bubbles:true}));
        };
        player.onerror = () => { if (active()) { stop(); this.status.textContent = words[5]; } };
        player.src = this.dataset[this.choice.value];
      }
      document.querySelectorAll('video,audio').forEach(media => media.pause());
      const {player} = current;
      this.state(6);
      player.play().catch(error => {
        if (current?.player !== player || error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') {
          stop();
          this.status.textContent = words[0] + ' ▶';
        } else player.onerror();
      });
    }
  }

  window.addEventListener('pagehide', stop);
  document.addEventListener('story-stop', stop);
  window.addEventListener('hashchange', stop);
  document.addEventListener('play', stop, true);
  document.addEventListener('close', stop, true);
  document.addEventListener('click', e => {
    if (e.target.closest('.chapters button')) stop();
  }, true);
  customElements.define('profile-audio', ProfileAudio);
})();
