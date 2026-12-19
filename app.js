
(() => {
  const tg = window.Telegram?.WebApp;

  if (tg) {
    tg.ready();
    tg.expand();

    try {
      tg.setHeaderColor("#101b2c");
      tg.setBackgroundColor("#101b2c");
    } catch (error) {
      console.warn("Не удалось изменить цвет Telegram:", error);
    }
  }

  const avatarFrame = document.getElementById("talkingAvatar");

  if (!avatarFrame) {
    console.error("Окно Talking Avatar не найдено.");
    return;
  }

  // Подстраиваем высоту под экран телефона.
  function resizeAvatar() {
    const isSmallScreen = window.innerWidth < 480;
    avatarFrame.style.height = isSmallScreen ? "620px" : "680px";
  }

  resizeAvatar();
  window.addEventListener("resize", resizeAvatar);

  // Важно:
  // Сам разговор, микрофон и завершение звонка
  // управляются окном Talking Avatar.
  // Страница не вмешивается в работу агента.
})();
