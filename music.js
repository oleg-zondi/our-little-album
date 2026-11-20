const albumMusic = (() => {
  const frame = document.querySelector('#albumPlayer');
  const control = document.querySelector('#musicToggle');
  const panel = document.querySelector('#music');
  const background = 'Nm6ENxo40ik';
  const closing = 'AJtDXIazrMo';
  let track = background;
  let player;
  let ready = false;
  let started = false;
  let wanted = false;

  function label(playing) {
    control.textContent = playing ? '♫ Пауза' : '♫ Увімкнути';
    control.setAttribute('aria-pressed', String(playing));
  }
  function manual() {
    wanted = false;
    label(false);
    control.textContent = '▶ Відкрити плеєр';
    control.onclick = () => { panel.scrollIntoView({block:'center'}); frame.focus(); };
  }
  function toggle() {
    wanted = !wanted;
    if (!ready) { manual(); control.onclick(); return; }
    if (wanted) player.playVideo();
    else player.pauseVideo();
    label(wanted);
  }
  control.onclick = toggle;
  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player(frame, {events:{
      onReady(event) {
        player = event.target;
        ready = true;
        control.onclick = toggle;
        player.setVolume(35);
        if (wanted) player.playVideo();
      },
      onStateChange(event) {
        if (event.data === 1 || event.data === 2) {
          wanted = event.data === 1;
          label(wanted);
          control.onclick = toggle;
        }
      },
      onAutoplayBlocked: manual,
      onError: manual
    }});
  };
  function select(id) {
    track = id;
    const title = id === closing ? 'Ellie Goulding · Love Me Like You Do' : 'Ярмак · З якого ти поверху неба?';
    frame.title = title;
    panel.querySelector('p').textContent = title;
    panel.querySelector('a').href = 'https://music.youtube.com/watch?v=' + id;
    if (ready) {
      const method = wanted ? 'loadPlaylist' : 'cuePlaylist';
      player[method]([id]);
      player.setLoop(true);
    } else {
      frame.src = 'https://www.youtube-nocookie.com/embed/'+id+'?enablejsapi=1&playsinline=1&loop=1&playlist='+id+'&autoplay='+Number(wanted);
    }
  }
  return {
    begin() {
      if (started) return;
      started = true;
      wanted = true;
      if (ready) player.playVideo();
      else {
        select(track);
        window.setTimeout(()=>{if(!ready) manual()},3500);
      }
    },
    openAlbum() {
      wanted = true;
      started = true;
      if (track !== background || !ready) select(background);
      else { player.seekTo(0,true); player.playVideo(); }
    },
    position() {
      if (!ready || track !== background || !player.getDuration()) return null;
      return {time:player.getCurrentTime(), duration:player.getDuration(), state:player.getPlayerState()};
    },
    jump(index, count) {
      const position = this.position();
      if (position) player.seekTo(position.duration * index / count + 0.05,true);
    },
    finale() { if(track!==closing) select(closing); },
    restart() { select(background); }
  };
})();
