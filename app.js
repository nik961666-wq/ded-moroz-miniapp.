(function () {
  'use strict';

  /* ===== НАСТРОЙКА ===== */
  var CONFIG = {
    // Страница агента Talking Avatar (та же, что открывает их embed.js внутри iframe).
    // Дополнительно можно добавить &hide=chat,end или &on=captions.
    AVATAR_URL: 'https://app.talking-avatar.dev/agent/d3c3bc72-34f5-4052-82b0-ba4d91b50d2d?embed=1',
    RING_MS: 4200,           // сколько длятся «гудки»
    MAX_SECONDS: 300,        // звонок заканчивается через 5 минут
    WARN_SECONDS: 270,       // за 30 секунд до конца показываем «пора прощаться»
    TAP_TO_FULLSCREEN: true  // тап по видео прячет кнопки и включает полный экран
  };

  var tg = window.Telegram && window.Telegram.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();
    try { tg.setHeaderColor('#08112b'); tg.setBackgroundColor('#08112b'); } catch (e) {}
    try { tg.disableVerticalSwipes(); } catch (e) {}
  }

  var $ = function (id) { return document.getElementById(id); };
  var intro = $('intro'), stage = $('stage'), video = $('video'), tap = $('tap');
  var callBtn = $('call'), label = $('label'), status = $('status');
  var timerEl = $('timer'), msg = $('msg'), toast = $('toast');
  var ringT1, ringT2, tick, seconds = 0, immersive = false;

  // Снег
  var snow = $('snow');
  for (var i = 0; i < 28; i++) {
    var s = document.createElement('i');
    var z = 3 + Math.random() * 4;
    s.style.cssText = 'left:' + Math.random() * 100 + '%;width:' + z + 'px;height:' + z + 'px;' +
      'animation-duration:' + (7 + Math.random() * 9) + 's;animation-delay:' + (-Math.random() * 14) + 's';
    snow.appendChild(s);
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function startCall() {
    if (intro.classList.contains('calling')) return;
    intro.classList.add('calling');
    label.textContent = 'Соединяем…';
    status.textContent = 'Идут гудки…';
    if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');
    ringT1 = setTimeout(function () { status.textContent = 'Дедушка Мороз берёт трубку…'; }, CONFIG.RING_MS * 0.45);
    ringT2 = setTimeout(openStage, CONFIG.RING_MS);
  }

  function openStage() {
    intro.hidden = true;
    stage.hidden = false;
    seconds = 0;
    timerEl.textContent = '00:00';
    tick = setInterval(function () {
      seconds++;
      timerEl.textContent = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
      if (seconds === CONFIG.WARN_SECONDS) {
        toast.hidden = false;
        if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred('warning');
        setTimeout(function () { toast.hidden = true; }, 9000);
      }
      if (seconds >= CONFIG.MAX_SECONDS) endCall('limit');
    }, 1000);

    if (!CONFIG.AVATAR_URL) {
      showMsg('Не указан адрес аватара. Заполните AVATAR_URL в app.js.');
      return;
    }
    var f = document.createElement('iframe');
    f.src = CONFIG.AVATAR_URL;
    f.allow = 'microphone; autoplay; fullscreen';
    f.setAttribute('allowfullscreen', '');
    f.title = 'Дедушка Мороз';
    video.appendChild(f);
    if (!CONFIG.TAP_TO_FULLSCREEN) tap.hidden = true;
  }

  function showMsg(text) { msg.textContent = text; msg.hidden = false; }

  function endCall(reason) {
    clearTimeout(ringT1); clearTimeout(ringT2); clearInterval(tick);
    exitFullscreen();
    video.innerHTML = '';
    msg.hidden = true;
    toast.hidden = true;
    stage.classList.remove('immersive'); immersive = false;
    stage.hidden = true;
    intro.hidden = false;
    intro.classList.remove('calling');
    label.textContent = 'Позвонить';
    status.textContent = reason === 'limit' ? 'Дедушка поехал дарить подарки. С наступающим!' : '';
  }

  function enterFullscreen() {
    try {
      if (tg && tg.requestFullscreen) { tg.requestFullscreen(); return; }
    } catch (e) {}
    var el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
  }
  function exitFullscreen() {
    try {
      if (tg && tg.exitFullscreen && tg.isFullscreen) tg.exitFullscreen();
    } catch (e) {}
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
  }

  function toggleImmersive() {
    immersive = !immersive;
    stage.classList.toggle('immersive', immersive);
    immersive ? enterFullscreen() : exitFullscreen();
  }

  callBtn.addEventListener('click', startCall);
  $('end').addEventListener('click', function () { endCall('user'); });
  $('fs').addEventListener('click', toggleImmersive);
  tap.addEventListener('click', function () { if (CONFIG.TAP_TO_FULLSCREEN) toggleImmersive(); });
})();
