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

  const avatarShell = document.getElementById("avatarFrame");
  const startCallButton = document.getElementById("startCallButton");
  const precallScreen = document.getElementById("precallScreen");
  const connectingScreen = document.getElementById("connectingScreen");
  const callHint = document.getElementById("callHint");
  const expandButton = document.getElementById("expandCall");
  const closeButton = document.getElementById("closeCall");
  let previousScrollY = 0;
  let callFrameCreated = false;

  if (!avatarShell || !startCallButton) {
    console.error("Не найдены элементы видеозвонка.");
    return;
  }

  function loadAvatar() {
    if (callFrameCreated) return;
    callFrameCreated = true;

    avatarShell.classList.remove("is-idle");
    avatarShell.classList.add("is-connecting");
    precallScreen.hidden = true;
    connectingScreen.hidden = false;
    startCallButton.disabled = true;

    const frame = document.createElement("iframe");
    frame.id = "talkingAvatar";
    frame.title = "Видеозвонок с Дедушкой Морозом";
    frame.src = "https://app.talking-avatar.dev/agent/0bc8281e-d09e-4531-896a-23aae23cb6fe?embed=1";
    frame.allow = "microphone; autoplay";
    frame.allowFullscreen = true;

    frame.addEventListener("load", () => {
      connectingScreen.hidden = true;
      avatarShell.classList.remove("is-connecting");
      avatarShell.classList.add("is-live");
      expandButton?.classList.remove("is-hidden");
      if (callHint) {
        callHint.innerHTML = '<span class="hint-icon">🎙</span><p><strong>Почти готово!</strong> В окне Talking Avatar нажми «Start call» и разреши доступ к микрофону, чтобы действительно начать разговор.</p>';
      }
    }, { once: true });

    avatarShell.insertBefore(frame, closeButton);
    frame.addEventListener("error", () => {
      connectingScreen.hidden = true;
      precallScreen.hidden = false;
      avatarShell.classList.remove("is-connecting");
      avatarShell.classList.add("is-idle");
      callFrameCreated = false;
      startCallButton.disabled = false;
      if (callHint) {
        callHint.innerHTML = '<span class="hint-icon">⚠️</span><p><strong>Не удалось загрузить звонок.</strong> Проверь подключение к интернету и попробуй ещё раз.</p>';
      }
    }, { once: true });
  }

  startCallButton.addEventListener("click", loadAvatar);

  function expandVideo() {
    if (!avatarShell.classList.contains("is-live")) return;
    previousScrollY = window.scrollY;
    avatarShell.classList.add("is-expanded");
    document.body.classList.add("video-expanded");
    expandButton?.setAttribute("aria-pressed", "true");
    closeButton?.focus({ preventScroll: true });

    if (avatarShell.requestFullscreen) {
      const result = avatarShell.requestFullscreen();
      if (result && typeof result.catch === "function") result.catch(() => {});
    }
  }

  function collapseVideo() {
    if (!avatarShell.classList.contains("is-expanded")) return;
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    avatarShell.classList.remove("is-expanded");
    document.body.classList.remove("video-expanded");
    expandButton?.setAttribute("aria-pressed", "false");
    window.scrollTo({ top: previousScrollY, behavior: "auto" });
    expandButton?.focus({ preventScroll: true });
  }

  expandButton?.addEventListener("click", expandVideo);
  closeButton?.addEventListener("click", collapseVideo);

  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && avatarShell.classList.contains("is-expanded")) {
      avatarShell.classList.remove("is-expanded");
      document.body.classList.remove("video-expanded");
      expandButton?.setAttribute("aria-pressed", "false");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") collapseVideo();
  });

  function resizeAvatar() {
    if (avatarShell.classList.contains("is-expanded")) return;
    const isSmallScreen = window.innerWidth < 480;
    const preferredHeight = Math.round(window.innerHeight * (isSmallScreen ? 0.76 : 0.78));
    const minHeight = isSmallScreen ? 580 : 620;
    const maxHeight = isSmallScreen ? 700 : 780;
    avatarShell.style.height = `${Math.max(minHeight, Math.min(maxHeight, preferredHeight))}px`;
  }

  resizeAvatar();
  window.addEventListener("resize", resizeAvatar, { passive: true });
})();
