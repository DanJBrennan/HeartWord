(() => {
  const video = document.getElementById('film-player');
  if (!video) return;
  const context = document.querySelector('.scene-context');
  const [back, paused, unavailable] = ({
    en: ['Back to', 'Press play to watch the scene.', 'Scene unavailable. You can still play the film.'],
    id: ['Kembali ke', 'Tekan putar untuk menonton adegan ini.', 'Adegan tidak tersedia. Anda masih bisa memutar filmnya.'],
    ne: ['परिचयमा फर्कनुहोस्', 'दृश्य हेर्न ▶ थिच्नुहोस्।', 'दृश्य उपलब्ध छैन। चलचित्र भने हेर्न सक्नुहुन्छ।']
  })[document.documentElement.lang];
  const message = document.createElement('span');
  const link = document.createElement('a');
  context.append(link, message);
  let active;
  function jump() {
    // Only jump to entries from this page's own cast, never arbitrary URL times.
    const cue = [...document.querySelectorAll('#cast a.watch-person')].find(a => a.hash === location.hash);
    if (active) {
      video.pause();
      active.abort();
      active = null;
      context.hidden = true;
    }
    if (!cue) return;
    const at = Number(cue.dataset.at);
    const panel = cue.closest('.cast-person');
    active = new AbortController();
    const {signal} = active;
    link.href = '#' + panel.id;
    link.textContent = '← ' + back + (document.documentElement.lang === 'ne' ? ' · ' : ' ') + panel.querySelector('h3').textContent;
    context.hidden = false;
    message.textContent = '';
    video.focus({preventScroll:true});
    video.scrollIntoView({block:'center',behavior:'instant'});
    const failed = () => { message.textContent = unavailable; };
    const seek = () => {
      if (!Number.isFinite(video.duration) || Math.abs(video.duration - Number(video.dataset.runtime)) > 1 ||
          !Number.isFinite(at) || at < 0 || at >= video.duration) {
        video.pause();
        failed();
        return false;
      }
      video.currentTime = at;
      return true;
    };
    video.addEventListener('error', failed, {signal});
    video.addEventListener('playing', () => { message.textContent = ''; }, {signal});
    if (video.readyState >= 1) {
      if (!seek()) return;
    } else {
      video.addEventListener('loadedmetadata', seek, {once:true,signal});
      video.preload = 'metadata';
      video.load();
    }
    video.play().catch(error => {
      if (!signal.aborted && error.name !== 'AbortError')
        message.textContent = error.name === 'NotAllowedError' ? paused : unavailable;
    });
  }
  window.addEventListener('hashchange', jump);
  jump();
})();
