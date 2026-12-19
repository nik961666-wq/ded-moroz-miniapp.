(() => {
  const tg = window.Telegram?.WebApp;

  if (tg) {
    tg.ready();
    tg.expand();

    try {
      tg.setHeaderColor("#171522");
      tg.setBackgroundColor("#101522");
    } catch (error) {
      console.warn("Не удалось изменить цвет Telegram:", error);
    }
  }

  const avatarFrame = document.getElementById("talkingAvatar");

  if (!avatarFrame) {
    console.error("Окно Talking Avatar не найдено.");
    return;
  }

  // Высота iframe подстраивается под ширину экрана.
  // Содержимое самого Talking Avatar оформляется на стороне сервиса.
  function resizeAvatar() {
    const isSmallScreen = window.innerWidth < 480;
    avatarFrame.style.height = isSmallScreen ? "620px" : "680px";
  }

  resizeAvatar();
  window.addEventListener("resize", resizeAvatar, { passive: true });

  // Разговор, микрофон и кнопки внутри iframe управляются Talking Avatar.
  // Страница не вмешивается в работу агента.
})();
