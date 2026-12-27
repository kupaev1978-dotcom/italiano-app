const STORAGE_KEY = 'italiano-progress-v1';
const app = document.getElementById('app');

let state = loadState();
let view = { name: 'home' };
let currentLesson = null;
let lessonState = null;

const SPEAK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path class="speak-wave" d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="speak-wave" d="M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

const speech = {
  supported: typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function',
  button: null,
  token: 0,
  voicesPromise: null
};

let speechNoticeTimer = null;

function isItalianText(text) {
  const value = String(text || '').trim();
  if (!value) return false;
  if (/[А-Яа-яЁё]/.test(value)) return false;
  return /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(value);
}

function speakButton(text) {
  if (!speech.supported || !isItalianText(text)) return '';

  return `<button type="button" class="speak-btn" data-speak="${escapeHtml(text)}" aria-label="Прослушать" title="Прослушать">${SPEAK_ICON}</button>`;
}

function getSpeechVoices() {
  if (!speech.supported) return [];

  try {
    return window.speechSynthesis.getVoices() || [];
  } catch (e) {
    return [];
  }
}

function pickItalianVoice(voices) {
  return voices.find(voice => /^it[-_]IT/i.test(voice.lang || '')) ||
    voices.find(voice => /^it([-_]|$)/i.test(voice.lang || '')) ||
    null;
}

function loadSpeechVoices() {
  const existing = getSpeechVoices();
  if (existing.length) return Promise.resolve(existing);
  if (speech.voicesPromise) return speech.voicesPromise;

  speech.voicesPromise = new Promise(resolve => {
    const synth = window.speechSynthesis;
    let finished = false;

    const done = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      if (synth.removeEventListener) {
        synth.removeEventListener('voiceschanged', onChange);
      }
      speech.voicesPromise = null;
      resolve(getSpeechVoices());
    };

    const onChange = () => done();
    const timer = window.setTimeout(done, 1500);

    if (synth.addEventListener) {
      synth.addEventListener('voiceschanged', onChange);
    } else {
      synth.onvoiceschanged = onChange;
    }
  });

  return speech.voicesPromise;
}

function clearSpeakingButton() {
  if (!speech.button) return;

  speech.button.classList.remove('speaking');
  speech.button.setAttribute('aria-label', 'Прослушать');
  speech.button.title = 'Прослушать';
  speech.button = null;
}

function stopSpeaking() {
  speech.token += 1;
  clearSpeakingButton();

  if (!speech.supported) return;

  try {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }
  } catch (e) {
    // ignore
  }
}

function finishSpeech(token) {
  if (token !== speech.token) return;
  speech.token += 1;
  clearSpeakingButton();
}

function showSpeechNotice(message) {
  let notice = document.getElementById('speechNotice');

  if (!notice) {
    notice = document.createElement('div');
    notice.id = 'speechNotice';
    notice.className = 'speech-notice';
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    document.body.appendChild(notice);
  }

  notice.textContent = message;
  notice.classList.add('visible');

  window.clearTimeout(speechNoticeTimer);
  speechNoticeTimer = window.setTimeout(function () {
    notice.classList.remove('visible');
  }, 2600);
}

function startUtterance(text, voices, token) {
  const synth = window.speechSynthesis;
  const voice = pickItalianVoice(voices);

  if (!voice && voices.length) {
    finishSpeech(token);
    showSpeechNotice('На устройстве не найден итальянский голос');
    return;
  }

  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.lang = (voice && voice.lang) || 'it-IT';
  if (voice) utterance.voice = voice;
  utterance.rate = 0.95;
  utterance.pitch = 1;

  utterance.onend = function () {
    finishSpeech(token);
  };

  utterance.onerror = function (event) {
    if (token !== speech.token) return;
    finishSpeech(token);

    const error = event && event.error;
    if (error && error !== 'interrupted' && error !== 'canceled') {
      showSpeechNotice('Не удалось озвучить фразу');
    }
  };

  try {
    if (synth.speaking || synth.pending) synth.cancel();
    synth.speak(utterance);
  } catch (e) {
    finishSpeech(token);
    showSpeechNotice('Не удалось озвучить фразу');
    return;
  }

  window.setTimeout(function () {
    if (token !== speech.token) return;
    if (!synth.speaking && !synth.pending) {
      finishSpeech(token);
      showSpeechNotice('Не удалось озвучить фразу');
    }
  }, 2000);
}

function speakText(rawText, button) {
  const text = String(rawText || '').trim();
  if (!text || !button) return;

  if (!speech.supported) {
    showSpeechNotice('Озвучка не поддерживается на этом устройстве');
    return;
  }

  if (speech.button === button) {
    stopSpeaking();
    return;
  }

  stopSpeaking();

  const token = ++speech.token;

  speech.button = button;
  button.classList.add('speaking');
  button.setAttribute('aria-label', 'Озвучивается…');
  button.title = 'Остановить озвучку';

  const voices = getSpeechVoices();

  if (voices.length) {
    startUtterance(text, voices, token);
    return;
  }

  loadSpeechVoices().then(function (loaded) {
    if (token !== speech.token) return;
    startUtterance(text, loaded, token);
  });
}

document.addEventListener('click', function (event) {
  const target = event.target && event.target.closest ? event.target.closest('[data-speak]') : null;
  if (!target) return;

  event.preventDefault();
  speakText(target.getAttribute('data-speak'), target);
});

function defaultState() {
  return {
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    completedLessons: [],
    devMode: false
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch (error) {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function yesterdayISO() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function hasActiveStreak() {
  return state.lastActiveDate === todayISO() || state.lastActiveDate === yesterdayISO();
}

function markActivity() {
  const today = todayISO();

  if (state.lastActiveDate !== today) {
    state.streak = state.lastActiveDate === yesterdayISO() ? state.streak + 1 : 1;
    state.lastActiveDate = today;
  }
}

function getAllLessons() {
  const result = [];

  if (!window.COURSE) {
    return result;
  }

  for (const level of COURSE.levels) {
    for (const unit of level.units) {
      for (const lesson of unit.lessons) {
        result.push(lesson);
      }
    }
  }

  return result;
}

function lessonExists(id) {
  return Boolean(window.LESSONS && window.LESSONS[id]);
}

function findLessonMeta(id) {
  if (!window.COURSE) return null;

  for (const level of COURSE.levels) {
    for (const unit of level.units) {
      for (const lesson of unit.lessons) {
        if (lesson.id === id) {
          return lesson;
        }
      }
    }
  }

  return null;
}

function getPreviousExistingLessonId(id) {
  const lessons = getAllLessons();
  const index = lessons.findIndex(item => item.id === id);

  if (index === -1) {
    return null;
  }

  for (let i = index - 1; i >= 0; i--) {
    if (lessonExists(lessons[i].id)) {
      return lessons[i].id;
    }
  }

  return null;
}

function isLessonUnlocked(id) {
  if (state.devMode) {
    return true;
  }

  if (state.completedLessons.includes(id)) {
    return true;
  }

  const previousId = getPreviousExistingLessonId(id);

  if (!previousId) {
    return true;
  }

  return state.completedLessons.includes(previousId);
}

function isLessonAvailable(id) {
  return lessonExists(id) && isLessonUnlocked(id);
}

function shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[.,!?;:«»"'’‘]/g, '')
    .replace(/\s+/g, ' ');
}

function splitGapAnswer(answer) {
  return String(answer || '').split(/\s*\/\s*/);
}

function gapPlainText(sentence, answer) {
  const parts = splitGapAnswer(answer);
  let index = 0;

  return String(sentence || '').replace(/___/g, function () {
    const part = parts[index++];
    return part ? part : '___';
  });
}

function renderGapSentence(sentence, answer) {
  const safeSentence = escapeHtml(sentence || '');
  const parts = splitGapAnswer(answer);
  let index = 0;

  return safeSentence.replace(/___/g, function () {
    const part = parts[index++];
    return part
      ? `<span class="gap-filled">${escapeHtml(part)}</span>`
      : '<span class="gap-blank">___</span>';
  });
}

function renderTable(table) {
  if (!table) return '';

  const headers = table.headers || [];
  const rows = table.rows || [];

  let html = `<table class="theory-table">`;

  if (headers.length) {
    html += `<thead><tr>`;
    headers.forEach(header => {
      html += `<th>${escapeHtml(header)}</th>`;
    });
    html += `</tr></thead>`;
  }

  html += `<tbody>`;

  rows.forEach(row => {
    const cells = Array.isArray(row) ? row : [row];
    html += `<tr>`;
    cells.forEach(cell => {
      html += `<td>${escapeHtml(cell)}</td>`;
    });
    html += `</tr>`;
  });

  html += `</tbody></table>`;

  return html;
}

function renderTableExercise(ex) {
  const headers = ex.headers || [];
  const rows = ex.rows || [];
  const targetRow = Number(ex.targetRow);
  const targetColumn = Number(ex.targetColumn);
  const selected = lessonState.answer || '';

  let html = '<table class="theory-table exercise-table">';

  if (headers.length) {
    html += '<thead><tr>';
    headers.forEach(header => {
      html += `<th>${escapeHtml(header)}</th>`;
    });
    html += '</tr></thead>';
  }

  html += '<tbody>';

  rows.forEach((row, rowIndex) => {
    const cells = Array.isArray(row) ? row : [row];
    html += '<tr>';

    cells.forEach((cell, columnIndex) => {
      const isTarget = rowIndex === targetRow && columnIndex === targetColumn;

      if (isTarget) {
        const value = selected ? escapeHtml(selected) : '___';
        const filledClass = selected ? 'filled' : '';
        html += `<td class="table-target ${filledClass}">${value}</td>`;
      } else {
        html += `<td>${escapeHtml(cell)}</td>`;
      }
    });

    html += '</tr>';
  });

  html += '</tbody></table>';

  return html;
}

function contentToHtml(content) {
  if (!content) return '';

  if (typeof content === 'string') {
    return `<p>${escapeHtml(content)}${speakButton(content)}</p>`;
  }

  if (Array.isArray(content)) {
    return `<ul>` + content.map(item => {
      if (typeof item === 'string') {
        return `<li>${escapeHtml(item)}${speakButton(item)}</li>`;
      }

      if (item && item.text) {
        let li = `<li>${escapeHtml(item.text)}${speakButton(item.text)}`;

        if (item.sub) {
          const subArray = Array.isArray(item.sub) ? item.sub : [item.sub];
          li += `<ul>` + subArray.map(subItem => `<li>${escapeHtml(subItem)}${speakButton(subItem)}</li>`).join('') + `</ul>`;
        }

        li += `</li>`;
        return li;
      }

      return '';
    }).join('') + `</ul>`;
  }

  return '';
}

function tipToHtml(tip) {
  if (typeof tip === 'string') {
    return `<div class="tip">💡 ${escapeHtml(tip)}</div>`;
  }

  if (tip && tip.html) {
    return `<div class="tip">💡 ${tip.html}</div>`;
  }

  if (tip && tip.text) {
    return `<div class="tip">💡 ${escapeHtml(tip.text)}</div>`;
  }

  return '';
}

function mistakeToHtml(mistake) {
  if (typeof mistake === 'string') {
    return `<div class="warn">⚠️ ${escapeHtml(mistake)}</div>`;
  }

  if (mistake && mistake.html) {
    return `<div class="warn">⚠️ ${mistake.html}</div>`;
  }

  if (mistake && mistake.text) {
    return `<div class="warn">⚠️ ${escapeHtml(mistake.text)}</div>`;
  }

  return '';
}

function exampleToHtml(example) {
  if (typeof example === 'string') {
    return `<li>${escapeHtml(example)}${speakButton(example)}</li>`;
  }

  if (!example) return '';

  const it = example.it || example.italian || example.text || '';
  const ru = example.ru || example.translation || '';
  const note = example.note || '';

  let html = `<li><b>${escapeHtml(it)}</b>${speakButton(it)}`;

  if (ru) {
    html += ` — ${escapeHtml(ru)}`;
  }

  if (note) {
    html += `<br><span class="muted">${escapeHtml(note)}</span>`;
  }

  html += `</li>`;

  return html;
}

function dialogLineToHtml(line) {
  if (typeof line === 'string') {
    return `<p>${escapeHtml(line)}${speakButton(line)}</p>`;
  }

  if (!line) return '';

  const speaker = line.who || line.speaker || '';
  const text = line.text || line.it || line.italian || '';
  const ru = line.ru || line.translation || '';

  let html = `<p>`;

  if (speaker) {
    html += `<b>${escapeHtml(speaker)}:</b> `;
  }

  html += escapeHtml(text);
  html += speakButton(text);

  if (ru) {
    html += `<br><span class="muted">${escapeHtml(ru)}</span>`;
  }

  html += `</p>`;

  return html;
}

function theoryItemToHtml(item) {
  if (!item) return '';

  if (item.html) {
    return item.html;
  }

  let html = '';

  if (item.title) {
    html += `<h2>${escapeHtml(item.title)}${speakButton(item.title)}</h2>`;
  }

  if (item.summary) {
    html += `<p><b>${escapeHtml(item.summary)}</b>${speakButton(item.summary)}</p>`;
  }

  if (item.rule) {
    html += `<h3>Правило</h3>`;
    html += contentToHtml(item.rule);
  }

  if (item.table) {
    html += renderTable(item.table);
  }

  if (item.tips && item.tips.length) {
    html += item.tips.map(tipToHtml).join('');
  }

  if (item.mistakes && item.mistakes.length) {
    html += item.mistakes.map(mistakeToHtml).join('');
  }

  if (item.examples && item.examples.length) {
    html += `<h3>Примеры</h3>`;
    html += `<ul class="examples">` + item.examples.map(exampleToHtml).join('') + `</ul>`;
  }

  if (item.dialog && item.dialog.length) {
    html += `<h3>Диалог</h3>`;
    html += `<div class="dialog">` + item.dialog.map(dialogLineToHtml).join('') + `</div>`;
  }

  if (item.note) {
    html += `<p class="muted">${escapeHtml(item.note)}</p>`;
  }

  return html;
}

function pushHistoryLesson(id) {
  try {
    const entry = { page: 'lesson', lessonId: id };

    if (history.state && history.state.page === 'lesson') {
      history.replaceState(entry, '');
    } else {
      history.pushState(entry, '');
    }
  } catch (e) {
    // ignore
  }
}

function goBackToHome() {
  try {
    if (history.state && history.state.page === 'lesson') {
      history.back();
      return;
    }
  } catch (e) {
    // ignore
  }

  goHome();
}

window.addEventListener('popstate', function (event) {
  const st = event.state;

  if (st && st.page === 'lesson' && lessonExists(st.lessonId)) {
    startLesson(st.lessonId, false);
  } else {
    currentLesson = null;
    lessonState = null;
    view = { name: 'home' };
    render();
  }
});

function exportProgress() {
  const payload = {
    app: 'italiano-app',
    version: 1,
    exportedAt: new Date().toISOString(),
    state: state
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'italiano-progress-' + todayISO() + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);
}

function importProgress(file) {
  const reader = new FileReader();

  reader.onload = function () {
    try {
      const parsed = JSON.parse(reader.result);
      const incoming = parsed && parsed.state ? parsed.state : parsed;

      if (!incoming || typeof incoming !== 'object') {
        alert('Файл не похож на сохранённый прогресс.');
        return;
      }

      if (!confirm('Загрузить прогресс из файла? Текущий прогресс на этом устройстве будет заменён.')) {
        return;
      }

      state = { ...defaultState(), ...incoming };

      if (!Array.isArray(state.completedLessons)) {
        state.completedLessons = [];
      }
      if (typeof state.xp !== 'number') {
        state.xp = 0;
      }
      if (typeof state.streak !== 'number') {
        state.streak = 0;
      }
      if (typeof state.devMode !== 'boolean') {
        state.devMode = false;
      }

      saveState();
      render();
      alert('Прогресс загружен! 🎉');
    } catch (e) {
      alert('Не удалось прочитать файл. Проверь, что это правильный файл экспорта.');
    }
  };

  reader.readAsText(file);
}

function render() {
  if (!app) return;

  stopSpeaking();

  if (view.name === 'home') {
    renderHome();
    bindHome();
  } else if (view.name === 'lesson') {
    renderLesson();
    bindLesson();
  } else if (view.name === 'result') {
    renderResult();
    bindResult();
  } else if (view.name === 'failed') {
    renderFailed();
    bindFailed();
  }
}

function renderHome() {
  if (!window.COURSE) {
    app.innerHTML = `
      <div class="container">
        <div class="card">
          <h1>Ошибка загрузки курса</h1>
          <p>Не найден файл <code>data/course.js</code> или в нём нет <code>window.COURSE</code>.</p>
        </div>
      </div>
    `;
    return;
  }

  const lessons = getAllLessons();
  const completedCount = lessons.filter(lesson => state.completedLessons.includes(lesson.id)).length;
  const streak = hasActiveStreak() ? state.streak : 0;

  app.innerHTML = `
    <div class="container">
      <div class="topbar">
        <div class="stat">⚡ ${state.xp} XP</div>
        <div class="stat">🔥 ${streak} дн.</div>
        <div class="stat">✅ ${completedCount}/${lessons.length}</div>
      </div>

      <div class="card">
        <h1>Italiano A0–A2</h1>
        <p>
          Полный каркас курса. Строгий режим урока: 5 сердец.
          Ошибки уменьшают XP. Подсказка стоит 1 сердечко.
        </p>
      </div>

      ${COURSE.levels.map(level => `
        <section class="card">
          <h2>${escapeHtml(level.title)}</h2>

          ${level.units.map(unit => `
            <h3>${escapeHtml(unit.title)}</h3>
            <div class="lesson-list">
              ${unit.lessons.map(lessonButton).join('')}
            </div>
          `).join('')}
        </section>
      `).join('')}

      <div class="card">
        <h3>⚙️ Режим разработчика</h3>
        <p class="muted">${state.devMode ? "Включён: все уроки открыты — удобно тестировать новый контент." : "Выключен: уроки открываются по порядку, как в Duolingo."}</p>
        <button class="btn ${state.devMode ? "btn-red" : "btn-blue"}" data-devmode type="button">
          ${state.devMode ? "Выключить: уроки по порядку" : "Включить: открыть все уроки"}
        </button>
      </div>

      <div class="card">
        <h3>Резервные копии</h3>
        <p class="muted">Сохрани прогресс в файл или загрузи его на другом устройстве.</p>
        <button class="btn btn-blue" data-export type="button">💾 Экспорт прогресса</button>
        <button class="btn btn-green" data-import type="button">📂 Импорт прогресса</button>
        <input id="importFile" type="file" accept="application/json,.json" hidden>
      </div>

      <button class="btn btn-disabled" data-reset type="button">
        Сбросить прогресс
      </button>
    </div>
  `;
}

function lessonButton(lesson) {
  const exists = lessonExists(lesson.id);
  const unlocked = isLessonUnlocked(lesson.id);
  const done = state.completedLessons.includes(lesson.id);
  const isCheckpoint = lesson.type === 'checkpoint';

  const icon = isCheckpoint ? '🎯' : exists ? (done ? '✅' : '▶️') : '⏳';

  if (!exists) {
    return `<button class="btn btn-disabled" disabled>${icon} ${escapeHtml(lesson.title)}</button>`;
  }

  if (!unlocked) {
    return `<button class="btn btn-disabled" disabled>🔒 ${escapeHtml(lesson.title)}</button>`;
  }

  return `
    <button class="btn ${done ? 'btn-blue' : 'btn-green'}" data-open="${lesson.id}" type="button">
      ${icon} ${escapeHtml(lesson.title)}
    </button>
  `;
}

function bindHome() {
  document.querySelectorAll('[data-open]').forEach(button => {
    button.addEventListener('click', () => {
      openLesson(button.dataset.open);
    });
  });

  const resetButton = document.querySelector('[data-reset]');
  if (resetButton) {
    resetButton.addEventListener('click', resetProgress);
  }

  const exportButton = document.querySelector('[data-export]');
  if (exportButton) {
    exportButton.addEventListener('click', exportProgress);
  }

  const importButton = document.querySelector('[data-import]');
  const importFile = document.getElementById('importFile');

  if (importButton && importFile) {
    importButton.addEventListener('click', () => importFile.click());

    importFile.addEventListener('change', event => {
      const file = event.target.files && event.target.files[0];
      if (file) {
        importProgress(file);
      }
      event.target.value = '';
    });
  }

  const devButton = document.querySelector('[data-devmode]');
  if (devButton) {
    devButton.addEventListener('click', toggleDevMode);
  }
}

function toggleDevMode() {
  state.devMode = !state.devMode;
  saveState();
  render();
}

function renderLesson() {
  if (!currentLesson || !lessonState) {
    goHome();
    return;
  }

  if (lessonState.phase === 'theory') {
    renderTheory();
  } else {
    renderExercise();
  }
}

function renderTheory() {
  if (!currentLesson.theory || !currentLesson.theory.length) {
    lessonState.phase = 'exercise';
    loadExercise();
    renderExercise();
    return;
  }

  const item = currentLesson.theory[lessonState.theoryIndex];

  if (!item) {
    lessonState.phase = 'exercise';
    loadExercise();
    renderExercise();
    return;
  }

  const isLast = lessonState.theoryIndex === currentLesson.theory.length - 1;

  app.innerHTML = `
    <div class="container">
      <div class="topbar">
        <button id="backBtn" class="back-btn" type="button">← Назад</button>
        <div class="stat">❤️ ${lessonState.hearts}</div>
        <div class="stat">Теория ${lessonState.theoryIndex + 1}/${currentLesson.theory.length}</div>
      </div>

      <div class="card theory">
        ${theoryItemToHtml(item)}
      </div>

      <button id="nextTheoryBtn" class="btn btn-green" type="button">
        ${isLast ? 'Перейти к заданиям' : 'Дальше'}
      </button>
    </div>
  `;
}

function renderOptions() {
  return `
    <div class="options">
      ${lessonState.currentOptions.map((option, index) => `
        <div class="option-row">
          <button
            type="button"
            class="option ${lessonState.answer === option ? 'selected' : ''}"
            data-choice="${index}"
          >
            ${escapeHtml(option)}
          </button>
          ${speakButton(option)}
        </div>
      `).join('')}
    </div>
  `;
}

function gapSpeechText(sentence, answer) {
  const parts = splitGapAnswer(answer);
  let index = 0;

  return String(sentence || '').replace(/___/g, function () {
    const part = parts[index++];
    return part ? part : '…';
  });
}

function renderExercise() {
  if (!currentLesson.exercises || !currentLesson.exercises.length) {
    completeLesson();
    render();
    return;
  }

  const ex = currentLesson.exercises[lessonState.exerciseIndex];

  if (!ex) {
    completeLesson();
    render();
    return;
  }

  const questionSpeech = ex.type === 'fill' || ex.type === 'build' ? '' : speakButton(ex.question);

  let exerciseBody = '';

  if (ex.type === 'choice') {
    exerciseBody = renderOptions();
  }

  if (ex.type === 'fill') {
    exerciseBody = `
      <input
        id="fillInput"
        class="input"
        type="text"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        placeholder="${escapeHtml(ex.placeholder || 'Напиши по-итальянски')}"
        value="${escapeHtml(lessonState.answer)}"
        ${lessonState.feedback ? 'disabled' : ''}
      >
    `;
  }

  if (ex.type === 'build') {
    const chips = lessonState.buildIndexes.length
      ? lessonState.buildIndexes.map((wordIndex, position) => `
          <button type="button" class="chip" data-build-remove="${position}">
            ${escapeHtml(lessonState.buildWords[wordIndex])}
          </button>
        `).join('')
      : '<span class="muted">Нажимай на слова ниже</span>';

    const bank = lessonState.buildWords.map((word, index) => {
      const used = lessonState.buildIndexes.includes(index);

      return `
        <button
          type="button"
          class="word ${used ? 'used' : ''}"
          data-word="${index}"
          ${used ? 'disabled' : ''}
        >
          ${escapeHtml(word)}
        </button>
      `;
    }).join('');

    exerciseBody = `
      <div class="build-answer">
        ${chips}
      </div>
      <div class="word-bank">
        ${bank}
      </div>
    `;
  }

  if (ex.type === 'gap') {
    exerciseBody = `
      <div class="gap-sentence">
        ${renderGapSentence(ex.sentence, lessonState.answer)}
        ${speakButton(gapSpeechText(ex.sentence, lessonState.answer))}
      </div>
    `;

    if (Array.isArray(ex.options)) {
      exerciseBody += renderOptions();
    } else {
      exerciseBody += `
        <input
          id="fillInput"
          class="input"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          placeholder="${escapeHtml(ex.placeholder || 'Вставь пропущенное слово')}"
          value="${escapeHtml(lessonState.answer)}"
          ${lessonState.feedback ? 'disabled' : ''}
        >
      `;
    }
  }

  if (ex.type === 'table') {
    exerciseBody = renderTableExercise(ex);

    if (Array.isArray(ex.options)) {
      exerciseBody += renderOptions();
    } else {
      exerciseBody += `
        <input
          id="fillInput"
          class="input"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          placeholder="${escapeHtml(ex.placeholder || 'Впиши ответ')}"
          value="${escapeHtml(lessonState.answer)}"
          ${lessonState.feedback ? 'disabled' : ''}
        >
      `;
    }
  }

  if (ex.type === 'match') {
    exerciseBody = renderMatchExercise(ex);
  }

  if (ex.type === 'dialog-choice') {
    exerciseBody = renderDialogChoiceExercise(ex);
  }

  if (ex.type === 'error-choice') {
    exerciseBody = renderErrorChoiceExercise(ex);
  }

  if (!exerciseBody) {
    exerciseBody = `<p class="muted">Неизвестный тип упражнения: ${escapeHtml(ex.type || 'без типа')}</p>`;
  }

  const hintHtml = ex.hint && !lessonState.feedback
    ? `
      <div class="hint-area">
        ${lessonState.hintShown ? `<div class="hint-box">💡 ${escapeHtml(ex.hint)}</div>` : ''}
        <button
          id="hintBtn"
          class="btn-hint"
          type="button"
          ${lessonState.hintShown || lessonState.hearts <= 0 || ex.type === 'match' ? 'disabled' : ''}
        >
          ${lessonState.hintShown ? 'Подсказка использована' : 'Подсказка (-1 ❤️)'}
        </button>
      </div>
    `
    : '';

  const feedbackHtml = lessonState.feedback
    ? `
      <div class="feedback ${lessonState.feedback.ok ? 'good' : 'bad'}">
        ${escapeHtml(lessonState.feedback.text)}
      </div>
    `
    : '';

  const canCheck = canCheckCurrent();

  let actionHtml;

  if (lessonState.feedback) {
    const matchIncomplete = ex.type === 'match' &&
      lessonState.match &&
      Array.isArray(ex.pairs) &&
      Object.keys(lessonState.match.matched).length < ex.pairs.length;

    let label = 'Продолжить';

    if (!lessonState.feedback.ok && lessonState.hearts <= 0) {
      label = 'Сердца закончились';
    } else if (matchIncomplete) {
      label = 'Попробовать снова';
    }

    actionHtml = `
      <button
        id="continueBtn"
        class="btn ${lessonState.feedback.ok ? 'btn-green' : 'btn-red'}"
        type="button"
      >
        ${label}
      </button>
    `;
  } else if (ex.type === 'match') {
    actionHtml = `
      <div class="muted match-help">
        Нажимай сначала элемент слева, затем подходящий вариант справа.
        Ошибка стоит одного сердечка.
      </div>
    `;
  } else {
    actionHtml = `
      <button
        id="checkBtn"
        class="btn btn-green ${canCheck ? '' : 'btn-disabled'}"
        type="button"
        ${canCheck ? '' : 'disabled'}
      >
        Проверить
      </button>
    `;
  }

  app.innerHTML = `
    <div class="container">
      <div class="topbar">
        <button id="backBtn" class="back-btn" type="button">← Назад</button>
        <div class="stat">❤️ ${lessonState.hearts}</div>
        <div class="stat">Задание ${lessonState.exerciseIndex + 1}/${currentLesson.exercises.length}</div>
      </div>

      <div class="card">
        <h2>${escapeHtml(ex.question)}${questionSpeech}</h2>
        ${hintHtml}
        ${exerciseBody}
      </div>

      ${feedbackHtml}
      ${actionHtml}
    </div>
  `;
}

function renderMatchExercise(ex) {
  if (!lessonState.match || !Array.isArray(ex.pairs)) {
    return '<p class="muted">Нет пар для соединения.</p>';
  }

  const m = lessonState.match;

  const leftHtml = ex.pairs.map((pair, index) => {
    const matched = Boolean(m.matched[index]);
    const selected = m.selectedLeft === index;

    return `
      <div class="match-item">
        <button
          type="button"
          class="option match-left ${matched ? 'matched' : ''} ${selected ? 'selected' : ''}"
          data-match-left="${index}"
          ${matched ? 'disabled' : ''}
        >
          ${escapeHtml(pair.left)}
        </button>
        ${speakButton(pair.left)}
      </div>
    `;
  }).join('');

  const rightHtml = m.right.map(item => {
    const used = Boolean(m.matched[item.pairIndex]);

    return `
      <div class="match-item">
        <button
          type="button"
          class="option match-right ${used ? 'matched' : ''}"
          data-match-right="${item.pairIndex}"
          ${used ? 'disabled' : ''}
        >
          ${escapeHtml(item.text)}
        </button>
        ${speakButton(item.text)}
      </div>
    `;
  }).join('');

  return `
    <div class="match-columns">
      <div class="match-col">
        <h3>Слева</h3>
        ${leftHtml}
      </div>
      <div class="match-col">
        <h3>Справа</h3>
        ${rightHtml}
      </div>
    </div>
  `;
}

function renderDialogChoiceExercise(ex) {
  const dialogHtml = Array.isArray(ex.dialog) && ex.dialog.length
    ? `<div class="dialog-context">` + ex.dialog.map(dialogLineToHtml).join('') + `</div>`
    : '';

  const optionsHtml = renderOptions();

  return dialogHtml + optionsHtml;
}

function renderErrorChoiceExercise(ex) {
  if (Array.isArray(ex.tokens) && ex.tokens.length) {
    const tokensHtml = ex.tokens.map((token, index) => {
      const id = token.id || String(index);
      const selected = String(lessonState.answer) === String(id);

      return `
        <button
          type="button"
          class="error-token ${selected ? 'selected' : ''}"
          data-error-token="${escapeHtml(id)}"
        >
          ${escapeHtml(token.text)}
        </button>
      `;
    }).join(' ');

    const tokenSentence = ex.tokens.map(token => token.text).join(' ');

    return `<div class="error-sentence">${tokensHtml}${speakButton(tokenSentence)}</div>`;
  }

  const sentenceHtml = ex.sentence
    ? `<div class="error-sentence-plain">${escapeHtml(ex.sentence)}${speakButton(ex.sentence)}</div>`
    : '';

  const optionsHtml = renderOptions();

  return sentenceHtml + optionsHtml;
}

function bindLesson() {
  const backButton = document.getElementById('backBtn');
  if (backButton) {
    backButton.addEventListener('click', confirmExit);
  }

  const nextTheoryButton = document.getElementById('nextTheoryBtn');
  if (nextTheoryButton) {
    nextTheoryButton.addEventListener('click', nextTheory);
  }

  const hintButton = document.getElementById('hintBtn');
  if (hintButton) {
    hintButton.addEventListener('click', useHint);
  }

  document.querySelectorAll('[data-choice]').forEach(button => {
    button.addEventListener('click', () => {
      chooseOption(lessonState.currentOptions[Number(button.dataset.choice)]);
    });
  });

  const fillInput = document.getElementById('fillInput');
  if (fillInput) {
    fillInput.addEventListener('input', () => {
      lessonState.answer = fillInput.value;

      const checkButton = document.getElementById('checkBtn');
      if (checkButton) {
        const enabled = canCheckCurrent();
        checkButton.disabled = !enabled;
        checkButton.classList.toggle('btn-disabled', !enabled);
      }
    });

    fillInput.addEventListener('keydown', event => {
      if (event.key === 'Enter' && canCheckCurrent()) {
        checkAnswer();
      }
    });
  }

  document.querySelectorAll('[data-word]').forEach(button => {
    button.addEventListener('click', () => {
      addBuildWord(Number(button.dataset.word));
    });
  });

  document.querySelectorAll('[data-build-remove]').forEach(button => {
    button.addEventListener('click', () => {
      removeBuildWord(Number(button.dataset.buildRemove));
    });
  });

  document.querySelectorAll('[data-match-left]').forEach(button => {
    button.addEventListener('click', () => {
      if (lessonState.feedback) return;
      lessonState.match.selectedLeft = Number(button.dataset.matchLeft);
      render();
    });
  });

  document.querySelectorAll('[data-match-right]').forEach(button => {
    button.addEventListener('click', () => {
      handleMatchRight(Number(button.dataset.matchRight));
    });
  });

  document.querySelectorAll('[data-error-token]').forEach(button => {
    button.addEventListener('click', () => {
      if (lessonState.feedback) return;
      lessonState.answer = button.dataset.errorToken;
      render();
    });
  });

  const checkButton = document.getElementById('checkBtn');
  if (checkButton) {
    checkButton.addEventListener('click', checkAnswer);
  }

  const continueButton = document.getElementById('continueBtn');
  if (continueButton) {
    continueButton.addEventListener('click', continueAfterFeedback);
  }
}

function handleMatchRight(pairIndex) {
  if (lessonState.feedback) return;
  if (!lessonState.match || lessonState.match.selectedLeft === null) {
    return;
  }

  const ex = currentLesson.exercises[lessonState.exerciseIndex];

  if (!ex || !Array.isArray(ex.pairs)) {
    return;
  }

  const selectedLeft = lessonState.match.selectedLeft;

  if (selectedLeft === pairIndex) {
    lessonState.match.matched[selectedLeft] = true;
    lessonState.match.selectedLeft = null;

    if (Object.keys(lessonState.match.matched).length === ex.pairs.length) {
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Все пары соединены верно!'
      };
    }
  } else {
    lessonState.hearts = Math.max(0, lessonState.hearts - 1);
    lessonState.mistakes += 1;
    lessonState.match.selectedLeft = null;

    const wrongText = ex.explainWrong || 'Неверная пара. Попробуй ещё раз.';
    const extra = ex.explain ? ` ${ex.explain}` : '';

    lessonState.feedback = {
      ok: false,
      text: (wrongText + extra).trim()
    };
  }

  render();
}

function useHint() {
  if (!currentLesson || !lessonState) return;

  const ex = currentLesson.exercises[lessonState.exerciseIndex];

  if (!ex || !ex.hint || lessonState.hintShown || lessonState.feedback) return;
  if (ex.type === 'match') return;
  if (lessonState.hearts <= 0) return;

  lessonState.hearts = Math.max(0, lessonState.hearts - 1);
  lessonState.mistakes += 1;
  lessonState.hintShown = true;

  if (lessonState.hearts <= 0) {
    view = { name: 'failed' };
  }

  render();
}

function startLesson(id, push) {
  if (!lessonExists(id)) {
    return;
  }

  const data = window.LESSONS[id];
  const meta = findLessonMeta(id);

  const theory = Array.isArray(data.theory)
    ? data.theory
    : (data.html ? [{ html: data.html }] : []);

  const exercises = Array.isArray(data.exercises) ? data.exercises : [];

  currentLesson = {
    id: data.id || id,
    title: data.title || (meta && meta.title) || 'Урок',
    xp: data.xp || (meta && meta.xp) || (meta && meta.type === 'checkpoint' ? 50 : 20),
    theory,
    exercises
  };

  lessonState = {
    phase: 'theory',
    theoryIndex: 0,
    exerciseIndex: 0,
    hearts: 5,
    mistakes: 0,
    feedback: null,
    answer: '',
    buildIndexes: [],
    buildWords: [],
    currentOptions: [],
    match: null,
    hintShown: false
  };

  view = { name: 'lesson' };

  if (push) {
    pushHistoryLesson(id);
  }

  render();
}

function openLesson(id) {
  if (!isLessonAvailable(id)) {
    return;
  }

  startLesson(id, true);
}

function nextTheory() {
  if (!currentLesson || !lessonState) return;

  if (lessonState.theoryIndex < currentLesson.theory.length - 1) {
    lessonState.theoryIndex += 1;
  } else {
    if (currentLesson.exercises.length) {
      lessonState.phase = 'exercise';
      loadExercise();
    } else {
      completeLesson();
    }
  }

  render();
}

function loadExercise() {
  const ex = currentLesson.exercises[lessonState.exerciseIndex];

  if (!ex) return;

  lessonState.feedback = null;
  lessonState.answer = '';
  lessonState.buildIndexes = [];
  lessonState.buildWords = ex.type === 'build' ? shuffle(ex.words || []) : [];
  lessonState.match = null;
  lessonState.hintShown = false;

  const hasOptions =
    ex.type === 'choice' ||
    ex.type === 'dialog-choice' ||
    (ex.type === 'error-choice' && !Array.isArray(ex.tokens)) ||
    (ex.type === 'gap' && Array.isArray(ex.options)) ||
    (ex.type === 'table' && Array.isArray(ex.options));

  if (hasOptions) {
    lessonState.currentOptions = shuffle(ex.options || []);
  } else {
    lessonState.currentOptions = [];
  }

  if (ex.type === 'match') {
    lessonState.match = {
      right: shuffle((ex.pairs || []).map((pair, index) => ({
        text: pair.right,
        pairIndex: index
      }))),
      matched: {},
      selectedLeft: null
    };
  }
}

function chooseOption(option) {
  if (!lessonState || lessonState.feedback) return;
  lessonState.answer = option;
  render();
}

function addBuildWord(index) {
  if (!lessonState || lessonState.feedback) return;
  lessonState.buildIndexes.push(index);
  render();
}

function removeBuildWord(position) {
  if (!lessonState || lessonState.feedback) return;
  lessonState.buildIndexes.splice(position, 1);
  render();
}

function canCheckCurrent() {
  const ex = currentLesson.exercises[lessonState.exerciseIndex];

  if (!ex) return false;

  if (ex.type === 'choice' || ex.type === 'dialog-choice' || ex.type === 'error-choice') {
    return Boolean(lessonState.answer);
  }

  if (ex.type === 'fill') {
    return Boolean(lessonState.answer.trim());
  }

  if (ex.type === 'build') {
    return lessonState.buildIndexes.length > 0;
  }

  if (ex.type === 'gap' || ex.type === 'table') {
    if (Array.isArray(ex.options)) {
      return Boolean(lessonState.answer);
    }

    return Boolean(lessonState.answer.trim());
  }

  return false;
}

function getCurrentUserAnswer() {
  const ex = currentLesson.exercises[lessonState.exerciseIndex];

  if (ex.type === 'build') {
    return lessonState.buildIndexes
      .map(index => lessonState.buildWords[index])
      .join(' ');
  }

  return lessonState.answer;
}

function checkAnswer() {
  if (!currentLesson || !lessonState || lessonState.feedback) return;

  const ex = currentLesson.exercises[lessonState.exerciseIndex];

  if (!ex) return;

  const userAnswer = getCurrentUserAnswer();

  if (ex.type === 'choice' || ex.type === 'dialog-choice') {
    const ok = userAnswer === ex.answer;

    if (ok) {
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно!'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;

      lessonState.feedback = {
        ok: false,
        text: `Правильный ответ: ${ex.answer}. ${ex.explain || ''}`.trim()
      };
    }

    render();
    return;
  }

  if (ex.type === 'error-choice' && Array.isArray(ex.tokens) && ex.tokens.length) {
    const ok = String(lessonState.answer) === String(ex.answer);

    if (ok) {
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно, нашёл ошибку.'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;

      const correctToken = ex.tokens.find((token, index) => {
        return String(token.id || index) === String(ex.answer);
      });

      const correctText = correctToken ? correctToken.text : String(ex.answer);

      lessonState.feedback = {
        ok: false,
        text: `Ошибка в слове: ${correctText}. ${ex.explain || ''}`.trim()
      };
    }

    render();
    return;
  }

  if (ex.type === 'error-choice') {
    const ok = userAnswer === ex.answer;

    if (ok) {
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно, нашёл ошибку.'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;

      lessonState.feedback = {
        ok: false,
        text: `Правильный ответ: ${ex.answer}. ${ex.explain || ''}`.trim()
      };
    }

    render();
    return;
  }

  if (ex.type === 'fill') {
    const accepted = ex.accept || [ex.answer];
    const ok = accepted.some(item => normalize(item) === normalize(userAnswer));

    if (ok) {
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно!'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;

      lessonState.feedback = {
        ok: false,
        text: `Правильный ответ: ${ex.answer}. ${ex.explain || ''}`.trim()
      };
    }

    render();
    return;
  }

  if (ex.type === 'build') {
    const ok = normalize(userAnswer) === normalize(ex.answer);

    if (ok) {
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно!'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;

      lessonState.feedback = {
        ok: false,
        text: `Правильный ответ: ${ex.answer}. ${ex.explain || ''}`.trim()
      };
    }

    render();
    return;
  }

  if (ex.type === 'gap') {
    let ok = false;

    if (Array.isArray(ex.options)) {
      ok = userAnswer === ex.answer;
    } else {
      const accepted = ex.accept || [ex.answer];
      ok = accepted.some(item => normalize(item) === normalize(userAnswer));
    }

    const full = gapPlainText(ex.sentence, ex.answer);

    if (ok) {
      lessonState.feedback = {
        ok: true,
        text: ex.explain || `Правильно: ${full}`
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;

      lessonState.feedback = {
        ok: false,
        text: `Правильно: ${full}. ${ex.explain || ''}`.trim()
      };
    }

    render();
    return;
  }

  if (ex.type === 'table') {
    let ok = false;

    if (Array.isArray(ex.options)) {
      ok = userAnswer === ex.answer;
    } else {
      const accepted = ex.accept || [ex.answer];
      ok = accepted.some(item => normalize(item) === normalize(userAnswer));
    }

    if (ok) {
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно!'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;

      lessonState.feedback = {
        ok: false,
        text: `Правильный ответ: ${ex.answer}. ${ex.explain || ''}`.trim()
      };
    }

    render();
    return;
  }

  lessonState.feedback = {
    ok: false,
    text: 'Неизвестный тип упражнения.'
  };

  render();
}

function continueAfterFeedback() {
  if (!lessonState.feedback) return;

  if (!lessonState.feedback.ok && lessonState.hearts <= 0) {
    view = { name: 'failed' };
    render();
    return;
  }

  const ex = currentLesson.exercises[lessonState.exerciseIndex];

  if (ex.type === 'match' && lessonState.match && Array.isArray(ex.pairs)) {
    const completed = Object.keys(lessonState.match.matched).length === ex.pairs.length;

    if (!lessonState.feedback.ok && !completed) {
      lessonState.feedback = null;
      render();
      return;
    }
  }

  if (lessonState.exerciseIndex + 1 < currentLesson.exercises.length) {
    lessonState.exerciseIndex += 1;
    loadExercise();
  } else {
    completeLesson();
  }

  render();
}

function completeLesson() {
  if (!currentLesson || !lessonState) return;

  const alreadyCompleted = state.completedLessons.includes(currentLesson.id);

  const baseXp = currentLesson.xp || 20;
  const penalty = lessonState.mistakes * 2;

  let earned = Math.max(5, baseXp - penalty);

  if (lessonState.mistakes === 0) {
    earned += 5;
  }

  if (alreadyCompleted) {
    earned = Math.max(1, Math.floor(earned / 2));
  }

  if (!alreadyCompleted) {
    state.completedLessons.push(currentLesson.id);
  }

  state.xp += earned;
  markActivity();
  saveState();

  view = {
    name: 'result',
    earned,
    perfect: lessonState.mistakes === 0,
    repeated: alreadyCompleted
  };
}

function renderResult() {
  app.innerHTML = `
    <div class="container">
      <div class="card">
        <h1>
          ${view.perfect ? 'Идеально! 🎉' : view.repeated ? 'Повторение завершено' : 'Урок пройден!'}
        </h1>
        <p><b>+${view.earned} XP</b></p>
        <p>Всего XP: ${state.xp}</p>
        <p>Серия: ${state.streak} дн.</p>
        <p>Ошибок за урок: ${lessonState ? lessonState.mistakes : 0}</p>
      </div>

      <button class="btn btn-green" data-home type="button">
        На главную
      </button>

      <button class="btn btn-blue" data-retry type="button">
        Повторить урок
      </button>
    </div>
  `;
}

function bindResult() {
  const homeButton = document.querySelector('[data-home]');
  if (homeButton) {
    homeButton.addEventListener('click', goBackToHome);
  }

  const retryButton = document.querySelector('[data-retry]');
  if (retryButton) {
    retryButton.addEventListener('click', () => {
      openLesson(currentLesson.id);
    });
  }
}

function renderFailed() {
  app.innerHTML = `
    <div class="container">
      <div class="card">
        <h1>Сердца закончились 💔</h1>
        <p>
          В строгом режиме 5 ошибок или использованных подсказок завершают урок.
          Попробуй снова: сначала точность, потом скорость.
        </p>
      </div>

      <button class="btn btn-red" data-retry type="button">
        Попробовать снова
      </button>

      <button class="btn btn-green" data-home type="button">
        На главную
      </button>
    </div>
  `;
}

function bindFailed() {
  const homeButton = document.querySelector('[data-home]');
  if (homeButton) {
    homeButton.addEventListener('click', goBackToHome);
  }

  const retryButton = document.querySelector('[data-retry]');
  if (retryButton) {
    retryButton.addEventListener('click', () => {
      openLesson(currentLesson.id);
    });
  }
}

function goHome() {
  try {
    if (history.state && history.state.page === 'lesson') {
      history.replaceState(null, '');
    }
  } catch (e) {
    // ignore
  }

  view = { name: 'home' };
  render();
}

function hasLessonProgress() {
  if (!lessonState) return false;

  if (lessonState.phase !== 'exercise') return false;

  if (lessonState.exerciseIndex > 0) return true;
  if (lessonState.feedback) return true;
  if (lessonState.hintShown) return true;

  return false;
}

function confirmExit() {
  if (!hasLessonProgress()) {
    goBackToHome();
    return;
  }

  if (confirm('Ты уже начал выполнять задания. Если выйдешь, урок начнётся заново: сердца и XP не сохранятся.')) {
    goBackToHome();
  }
}

function resetProgress() {
  if (confirm('Точно сбросить весь прогресс?')) {
    state = defaultState();
    saveState();
    render();
  }
}

try {
  history.replaceState(null, '');
} catch (e) {
  // ignore
}

render();
