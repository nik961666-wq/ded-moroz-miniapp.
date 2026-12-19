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
})();
