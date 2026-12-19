(() => {
  const tg = window.Telegram?.WebApp;
  if (tg) { tg.ready(); tg.expand(); try { tg.setHeaderColor("#101b2c"); tg.setBackgroundColor("#101b2c"); } catch (_) {} }

  const $ = id => document.getElementById(id);
  const startBtn = $("startBtn"), endBtn = $("endBtn"), micBtn = $("micBtn");
  const status = $("status"), timer = $("timer"), messages = $("messages");
  const mouth = $("mouth"), wave = $("wave"), hint = $("hint");
  const textInput = $("textInput");
  let active = false, remaining = 180, interval = null, recognition = null, lastReply = "";

  const addMessage = (text, who) => {
    const div = document.createElement("div");
    div.className = "message " + (who === "user" ? "user-message" : "santa-message");
    div.textContent = text;
    messages.appendChild(div); messages.scrollTop = messages.scrollHeight;
  };
  const setTimer = () => timer.textContent = `${String(Math.floor(remaining/60)).padStart(2,"0")}:${String(remaining%60).padStart(2,"0")}`;

  function speak(text) {
    lastReply = text;
    if (!("speechSynthesis" in window)) { status.textContent = "Ответ Деда Мороза показан в чате"; return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ru-RU"; utterance.rate = 0.88; utterance.pitch = 0.82;
    utterance.onstart = () => { mouth.classList.add("talking"); wave.classList.add("active"); status.textContent = "Дед Мороз говорит…"; };
    utterance.onend = () => { mouth.classList.remove("talking"); wave.classList.remove("active"); if (active) status.textContent = "Слушает тебя"; };
    utterance.onerror = () => { mouth.classList.remove("talking"); wave.classList.remove("active"); };
    window.speechSynthesis.speak(utterance);
  }
  function respond(raw) {
    const text = raw.trim(); if (!text || !active) return;
    addMessage(text, "user");
    const s = text.toLowerCase();
    let reply;
    if (/как зовут|меня зовут|я (аня|аня|миша|максим|саша|маш[а-я]*)/.test(s)) reply = "Очень приятно познакомиться! Я уже заглянул в свою волшебную книгу. Расскажешь, сколько тебе лет?";
    else if (/лет|годик|мне [0-9]/.test(s)) reply = "Какой ты уже большой или большая! А что тебе больше всего запомнилось в этом году?";
    else if (/подар|хочу|мечтаю/.test(s)) reply = "Хо-хо-хо! Желание принято! Я обязательно передам его своим помощникам. А ты веришь в новогодние чудеса?";
    else if (/да|верю|конечно/.test(s)) reply = "Вот и правильно! Чудеса особенно любят добрых и любознательных ребят. Загадаешь мне своё самое заветное желание?";
    else if (/нет|не знаю/.test(s)) reply = "Ничего страшного! Давай я загадаю тебе загадку. Зимой и летом одним цветом. Что это?";
    else if (/ёлк|елк|ёлочка/.test(s)) reply = "Правильно! Ты настоящий знаток загадок. А помогал ли ты наряжать ёлочку?";
    else if (/мама|папа|родител/.test(s)) reply = "Передавай им от меня большой новогодний привет! Не забывай помогать близким и радовать их.";
    else if (/пока|до свидан|спасибо/.test(s)) reply = "И тебе спасибо за чудесный разговор! Будь здоров, радуй близких и жди новогоднее волшебство. С Новым годом!";
    else reply = "Хо-хо-хо! Как интересно! Расскажи мне ещё. А какое новогоднее желание ты загадал?";
    addMessage(reply, "santa"); speak(reply);
  }
  function startRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { hint.textContent = "Голосовой ввод недоступен в этом браузере — напиши сообщение ниже."; return; }
    try {
      recognition = new SR(); recognition.lang = "ru-RU"; recognition.continuous = false; recognition.interimResults = false;
      recognition.onresult = e => { const t = e.results?.[0]?.[0]?.transcript; if (t) respond(t); };
      recognition.onerror = () => { if (active) hint.textContent = "Не удалось распознать речь. Попробуй ещё раз или напиши сообщение."; };
      recognition.onend = () => { micBtn.textContent = "🎙"; };
      recognition.start(); micBtn.textContent = "🎧"; hint.textContent = "Говори — Дед Мороз слушает";
    } catch (_) { hint.textContent = "Разреши доступ к микрофону или напиши сообщение."; }
  }
  function endCall(expired = false) {
    if (!active) return; active = false; clearInterval(interval);
    try { recognition?.stop(); } catch (_) {}
    window.speechSynthesis?.cancel(); mouth.classList.remove("talking"); wave.classList.remove("active");
    status.textContent = expired ? "Время волшебного звонка закончилось" : "Звонок завершён";
    hint.textContent = "Спасибо за разговор! До новых встреч!";
    startBtn.disabled = false; startBtn.textContent = "↻ Позвонить ещё раз";
    endBtn.disabled = true; micBtn.disabled = true; $("repeatBtn").disabled = true;
    addMessage("До скорой встречи! С Новым годом! 🎄", "santa");
  }
  startBtn.addEventListener("click", () => {
    if (active) return;
    active = true; remaining = 180; setTimer();
    startBtn.disabled = true; endBtn.disabled = false; micBtn.disabled = false; $("repeatBtn").disabled = false;
    status.textContent = "Соединение с Северным полюсом…"; hint.textContent = "Разреши микрофон, чтобы разговаривать голосом";
    addMessage("Алло-алло! Здравствуй, мой дорогой друг! Это Дедушка Мороз! Как тебя зовут?", "santa");
    speak("Алло-алло! Здравствуй, мой дорогой друг! Это Дедушка Мороз! Как тебя зовут?");
    interval = setInterval(() => { remaining--; setTimer(); if (remaining <= 0) endCall(true); }, 1000);
  });
  endBtn.addEventListener("click", () => endCall(false));
  micBtn.addEventListener("click", startRecognition);
  $("repeatBtn").addEventListener("click", () => { if (active && lastReply) speak(lastReply); });
  $("textForm").addEventListener("submit", e => { e.preventDefault(); const value = textInput.value; textInput.value = ""; respond(value); });
  setTimer();
})();