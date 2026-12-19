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

  const welcomeScreen = document.getElementById("welcomeScreen");
  const welcomeButton = document.getElementById("welcomeButton");

  if (welcomeScreen && welcomeButton) {
    document.body.classList.add("splash-open");
    welcomeButton.focus({ preventScroll: true });

    const closeWelcome = () => {
      welcomeScreen.classList.add("is-hidden");
      document.body.classList.remove("splash-open");

      window.setTimeout(() => {
        welcomeScreen.hidden = true;
        document.getElementById("call-title")?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start"
        });
      }, 560);
    };

    welcomeButton.addEventListener("click", closeWelcome);
    welcomeScreen.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeWelcome();
      if (event.key === "Tab") {
        event.preventDefault();
        welcomeButton.focus();
      }
    });
  }

  const avatarFrame = document.getElementById("talkingAvatar");

  if (!avatarFrame) {
    console.error("Окно Talking Avatar не найдено.");
    return;
  }

  const expandButton = document.getElementById("expandCall");
  const closeButton = document.getElementById("closeCall");
  let previousScrollY = 0;

  function expandVideo() {
    const frame = document.getElementById("avatarFrame");
    if (!frame || frame.classList.contains("is-expanded")) return;

    previousScrollY = window.scrollY;
    frame.classList.add("is-expanded");
    document.body.classList.add("video-expanded");
    expandButton?.setAttribute("aria-pressed", "true");
    closeButton?.focus({ preventScroll: true });

    // Try native fullscreen where supported; CSS fullscreen overlay is the fallback.
    if (frame.requestFullscreen) {
      const result = frame.requestFullscreen();
      if (result && typeof result.catch === "function") result.catch(() => {});
    }
  }

  function collapseVideo() {
    const frame = document.getElementById("avatarFrame");
    if (!frame) return;

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    frame.classList.remove("is-expanded");
    document.body.classList.remove("video-expanded");
    expandButton?.setAttribute("aria-pressed", "false");
    window.scrollTo({ top: previousScrollY, behavior: "auto" });
    expandButton?.focus({ preventScroll: true });
  }

  expandButton?.addEventListener("click", expandVideo);
  closeButton?.addEventListener("click", collapseVideo);

  document.addEventListener("fullscreenchange", () => {
    const frame = document.getElementById("avatarFrame");
    if (frame && !document.fullscreenElement && frame.classList.contains("is-expanded")) {
      frame.classList.remove("is-expanded");
      document.body.classList.remove("video-expanded");
      expandButton?.setAttribute("aria-pressed", "false");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") collapseVideo();
  });

  // Высота iframe подстраивается под ширину экрана.
  // Содержимое самого Talking Avatar оформляется на стороне сервиса.
  function resizeAvatar() {
    const isSmallScreen = window.innerWidth < 480;
    const preferredHeight = Math.round(window.innerHeight * (isSmallScreen ? 0.76 : 0.78));
    const minHeight = isSmallScreen ? 580 : 620;
    const maxHeight = isSmallScreen ? 700 : 780;
    const frameShell = document.getElementById("avatarFrame");
    if (frameShell && !frameShell.classList.contains("is-expanded")) {
      frameShell.style.height = `${Math.max(minHeight, Math.min(maxHeight, preferredHeight))}px`;
    }
  }

  resizeAvatar();
  window.addEventListener("resize", resizeAvatar, { passive: true });

  // Разговор, микрофон и кнопки внутри iframe управляются Talking Avatar.
  // Страница не вмешивается в работу агента.
})();
