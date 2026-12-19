
(() => {
  const tg = window.Telegram?.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();
    try {
      tg.setHeaderColor("#101b2c");
      tg.setBackgroundColor("#101b2c");
    } catch (_) {}
  }

  const $ = id => document.getElementById(id);
  const startBtn = $("startBtn"), endBtn = $("endBtn"), micBtn = $("micBtn");
  const status = $("status"), timer = $("timer"), messages = $("messages");
  const mouth = $("mouth"), wave = $("wave"), hint = $("hint");
  const textInput = $("textInput");

  const STORAGE_KEY = "dedMorozDeadline";
  const WARNING_KEY = "dedMorozWarning";

  let active = false;
  let remaining = 300;
  let deadline = null;
  let interval = null;
  let recognition = null;
  let lastReply = "";
  let warningPlayed = false;
  let fallbackTimer = null;

  const addMessage = (text, who) => {
    const div = document.createElement("div");
    div.className = "message " + (who === "user" ? "user-message" : "santa-message");
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  };

  const setTimer = () => {
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    timer.textContent =
      `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  function updateTimer() {
    if (!active || !deadline) return;

    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    setTimer();

    if (remaining <= 30 && remaining > 0 && !warningPlayed) {
      warningPlayed = true;
      sessionStorage.setItem(WARNING_KEY, "1");
      const warning = "Мой дорогой друг, наше волшебное время подходит к концу. У нас осталось всего полминутки!";
      addMessage(warning, "santa");
      speak(warning);
    }

    if (remaining <= 0) {
      endCall(true);
    }
  }

  function beginTimer() {
    if (!active || deadline) return;

    const savedDeadline = Number(sessionStorage.getItem(STORAGE_KEY));

    if (savedDeadline && savedDeadline > Date.now()) {
      deadline = savedDeadline;
    } else {
      deadline = Date.now() + 300000;
      sessionStorage.setItem(STORAGE_KEY, String(deadline));
      sessionStorage.removeItem(WARNING_KEY);
    }

    warningPlayed = sessionStorage.getItem(WARNING_KEY) === "1";

    clearInterval(interval);
    updateTimer();
    interval = setInterval(updateTimer, 1000);
  }

  function speak(text) {
    lastReply = text;

    if (!("speechSynthesis" in window)) {
      status.textContent = "Ответ Деда Мороза показан в чате";
      if (!deadline) beginTimer();
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ru-RU";
    utterance.rate = 0.88;
    utterance.pitch = 0.82;

    utterance.onstart = () => {
      clearTimeout(fallbackTimer);
      if (!deadline) beginTimer();
      mouth.classList.add("talking");
      wave.classList.add("active");
      status.textContent = "Дед Мороз говорит…";
    };

    utterance.onend = () => {
      mouth.classList.remove("talking");
      wave.classList.remove("active");
      if (active) status.textContent = "Слушает тебя";
    };

    utterance.onerror = () => {
      mouth.classList.remove("talking");
      wave.classList.remove("active");
      if (!deadline && active) beginTimer();
    };

    window.speechSynthesis.speak(utterance);
  }

  function respond(raw) {
    const text = raw.trim();
    if (!text || !active) return;

    addMessage(text, "user");
    const s = text.toLowerCase();
    let reply;

    if (/как зовут|меня зовут|я (аня|миша|максим|саша|маш[а-я]*)/.test(s))
      reply = "Очень приятно познакомиться! Я уже заглянул в свою волшебную книгу. Расскажешь, сколько тебе лет?";
    else if (/лет|годик|мне [0-9]/.test(s))
      reply = "Какой ты уже большой или большая! А что тебе больше всего запомнилось в этом году?";
    else if (/подар|хочу|мечтаю/.test(s))
      reply = "Хо-хо-хо! Желание принято! Я обязательно передам его своим помощникам. А ты веришь в новогодние чудеса?";
    else if (/да|верю|конечно/.test(s))
      reply = "Вот и правильно! Чудеса особенно любят добрых и любознательных ребят. Загадаешь мне своё самое заветное желание?";
    else if (/нет|не знаю/.test(s))
      reply = "Ничего страшного! Давай я загадаю тебе загадку. Зимой и летом одним цветом. Что это?";
    else if (/ёлк|елк|ёлочка/.test(s))
      reply = "Правильно! Ты настоящий знаток загадок. А помогал ли ты наряжать ёлочку?";
    else if (/мама|папа|родител/.test(s))
      reply = "Передавай им от меня большой новогодний привет! Не забывай помогать близким и радовать их.";
    else if (/пока|до свидан|спасибо/.test(s))
      reply = "И тебе спасибо за чудесный разговор! Будь здоров, радуй близких и жди новогоднее волшебство. С Новым годом!";
    else
      reply = "Хо-хо-хо! Как интересно! Расскажи мне ещё. А какое новогоднее желание ты загадал?";

    addMessage(reply, "santa");
    speak(reply);
  }

  function startRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SR) {
      hint.textContent = "Голосовой ввод недоступен в этом браузере — напиши сообщение ниже.";
      return;
    }

    try {
      recognition = new SR();
      recognition.lang = "ru-RU";
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = e => {
        const t = e.results?.[0]?.[0]?.transcript;
        if (t) respond(t);
      };

      recognition.onerror = () => {
        if (active) hint.textContent = "Не удалось распознать речь. Попробуй ещё раз или напиши сообщение.";
      };

      recognition.onend = () => {
        micBtn.textContent = "🎙";
      };

      recognition.start();
      micBtn.textContent = "🎧";
      hint.textContent = "Говори — Дед Мороз слушает";
    } catch (_) {
      hint.textContent = "Разреши доступ к микрофону или напиши сообщение.";
    }
  }

  function endCall(expired = false) {
    if (!active) return;

    active = false;
    clearInterval(interval);
    clearTimeout(fallbackTimer);

    try {
      recognition?.stop();
    } catch (_) {}

    window.speechSynthesis?.cancel();
    mouth.classList.remove("talking");
    wave.classList.remove("active");

    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(WARNING_KEY);

    status.textContent = expired
      ? "Время волшебного звонка закончилось"
      : "Звонок завершён";

    hint.textContent = "Спасибо за разговор! До новых встреч!";
    startBtn.disabled = false;
    startBtn.textContent = "↻ Позвонить ещё раз";
    endBtn.disabled = true;
    micBtn.disabled = true;
    $("repeatBtn").disabled = true;

    addMessage(
      expired
        ? "Мне пора возвращаться на Северный полюс! Спасибо за чудесный разговор. До новых встреч! 🎄"
        : "До скорой встречи! С Новым годом! 🎄",
      "santa"
    );
  }

  startBtn.addEventListener("click", () => {
    if (active) return;

    active = true;
    deadline = null;
    remaining = 300;
    warningPlayed = false;
    setTimer();

    const savedDeadline = Number(sessionStorage.getItem(STORAGE_KEY));

    if (savedDeadline && savedDeadline > Date.now()) {
      deadline = savedDeadline;
      warningPlayed = sessionStorage.getItem(WARNING_KEY) === "1";
      updateTimer();
      interval = setInterval(updateTimer, 1000);
    }

    startBtn.disabled = true;
    endBtn.disabled = false;
    micBtn.disabled = false;
    $("repeatBtn").disabled = false;

    status.textContent = "Соединение с Северным полюсом…";
    hint.textContent = "Разреши микрофон, чтобы разговаривать голосом";

    const greeting = "Здравствуй! Как же я рад нашей встрече! Я Дедушка Мороз. Скажи, как тебя зовут?";

    addMessage(greeting, "santa");
    speak(greeting);

    if (!deadline) {
      fallbackTimer = setTimeout(() => {
        if (active && !deadline) beginTimer();
      }, 4000);
    }
  });

  endBtn.addEventListener("click", () => endCall(false));
  micBtn.addEventListener("click", startRecognition);

  $("repeatBtn").addEventListener("click", () => {
    if (active && lastReply) speak(lastReply);
  });

  $("textForm").addEventListener("submit", e => {
    e.preventDefault();
    const value = textInput.value;
    textInput.value = "";
    respond(value);
  });

  setTimer();
})();
