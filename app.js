(() => {
  const tg = window.Telegram?.WebApp;

  if (tg) {
    tg.ready();
    tg.expand();

    try {
      tg.setHeaderColor("#0B1D3A");
      tg.setBackgroundColor("#0B1D3A");
    } catch (error) {
      console.warn("Не удалось изменить цвет Telegram:", error);
    }
  }

  let widgetLoaded = false;
  const callError = document.getElementById("callError");
  const callRetry = document.getElementById("callRetry");

  const loadWidget = () => {
    if (widgetLoaded) return;
    widgetLoaded = true;
    if (callError) callError.hidden = true;

    const s = document.createElement("script");
    s.id = "talkingAvatarScript";
    s.src = "https://app.talking-avatar.dev/embed.js";
    s.setAttribute("data-agent", "d3c3bc72-34f5-4052-82b0-ba4d91b50d2d");
    s.setAttribute("data-label", "Позвонить Деду Морозу");
    s.async = true;
    s.onerror = () => {
      s.remove();
      widgetLoaded = false;
      if (callError) callError.hidden = false;
    };
    document.body.appendChild(s);
  };

  if (callRetry) callRetry.addEventListener("click", loadWidget);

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
        loadWidget();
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

  // The provider's official widget owns the call UI and its start action.
  // Hide the old iframe-only controls so the visitor has a single call launcher.
  const oldStartButton = document.getElementById("startCallButton");
  if (oldStartButton) {
    oldStartButton.hidden = true;
    oldStartButton.style.display = "none";
  }

  const connectingScreen = document.getElementById("connectingScreen");
  if (connectingScreen) connectingScreen.hidden = true;

  const avatarShell = document.getElementById("avatarFrame");
  if (avatarShell) {
    avatarShell.classList.remove("is-connecting", "is-live", "is-expanded");
    avatarShell.classList.add("is-idle");
  }

  const callHint = document.getElementById("callHint");
  if (callHint) {
    callHint.innerHTML =
      '<span class="hint-icon">🎙</span><p><strong>Готов к встрече?</strong> Нажми «Позвонить Деду Морозу» в углу экрана и разреши доступ к микрофону.</p>';
  }

  if (!welcomeScreen || !welcomeButton) loadWidget();
})();
