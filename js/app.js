const STORAGE_KEY = 'italiano-progress-v1';
const DAILY_GOALS = [20, 50, 100];
const MONTH_NAMES = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];
const app = document.getElementById('app');

let state = loadState();
let view = { name: 'home' };
let currentLesson = null;
let lessonState = null;
let listeningState = null;
let profileMonth = null;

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
    synth.cancel();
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

function speakText(rawText, button, options) {
  const text = String(rawText || '').trim();
  if (!text || !button) return;

  if (!speech.supported) {
    showSpeechNotice('Озвучка не поддерживается на этом устройстве');
    return;
  }

  const restart = Boolean(options && options.restart);

  if (speech.button === button && !restart) {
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
    dailyGoal: DAILY_GOALS[0],
    days: {},
    answers: {
      correct: 0,
      total: 0
    },
    completedLessons: [],
    mistakes: [],
    devMode: false,
    listening: {
      sessions: 0,
      correct: 0,
      total: 0,
      bestPercent: 0,
      lastDate: null
    }
  };
}

function normalizeDailyGoal(value) {
  const num = Number(value);
  return DAILY_GOALS.includes(num) ? num : DAILY_GOALS[0];
}

function normalizeDays(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};

  const result = {};

  for (const key of Object.keys(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;

    const value = Number(raw[key]);
    if (!isFinite(value) || value <= 0) continue;

    result[key] = Math.floor(value);
  }

  return result;
}

function normalizeAnswers(raw) {
  const base = { correct: 0, total: 0 };
  if (!raw || typeof raw !== 'object') return base;

  const num = value => (typeof value === 'number' && isFinite(value) && value > 0 ? Math.floor(value) : 0);
  const total = num(raw.total);
  const correct = Math.min(total, num(raw.correct));

  return { correct, total };
}

function normalizeMistakes(raw) {
  if (!Array.isArray(raw)) return [];

  const result = [];
  const seen = new Set();
  const lessons = window.LESSONS || {};

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;

    const lessonId = typeof item.lessonId === 'string' ? item.lessonId : '';
    const exerciseIndex = Number(item.exerciseIndex);

    if (!lessonId || !Number.isInteger(exerciseIndex) || exerciseIndex < 0) continue;

    const lesson = lessons[lessonId];
    if (!lesson || !Array.isArray(lesson.exercises) || !lesson.exercises[exerciseIndex]) continue;

    const key = lessonId + '#' + exerciseIndex;
    if (seen.has(key)) continue;

    seen.add(key);
    result.push({ lessonId, exerciseIndex });
  }

  return result;
}

function normalizeListeningStats(raw) {
  const base = { sessions: 0, correct: 0, total: 0, bestPercent: 0, lastDate: null };

  if (!raw || typeof raw !== 'object') return base;

  const num = value => (typeof value === 'number' && isFinite(value) && value > 0 ? Math.floor(value) : 0);

  return {
    sessions: num(raw.sessions),
    correct: num(raw.correct),
    total: num(raw.total),
    bestPercent: Math.min(100, num(raw.bestPercent)),
    lastDate: typeof raw.lastDate === 'string' ? raw.lastDate : null
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const loaded = { ...defaultState(), ...JSON.parse(raw) };
    loaded.listening = normalizeListeningStats(loaded.listening);
    loaded.mistakes = normalizeMistakes(loaded.mistakes);
    loaded.dailyGoal = normalizeDailyGoal(loaded.dailyGoal);
    loaded.days = normalizeDays(loaded.days);
    loaded.answers = normalizeAnswers(loaded.answers);
    loaded.streak = computeStreak(loaded.days, loaded.dailyGoal);
    return loaded;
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

function formatDateISO(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function todayISO() {
  return formatDateISO(new Date());
}

function yesterdayISO() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatDateISO(d);
}

function shiftISO(iso, delta) {
  const parts = String(iso).split('-').map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  date.setDate(date.getDate() + delta);
  return formatDateISO(date);
}

function computeStreak(days, goal) {
  const map = days && typeof days === 'object' ? days : {};
  const target = normalizeDailyGoal(goal);
  const met = iso => (Number(map[iso]) || 0) >= target;

  const today = todayISO();
  let cursor = met(today) ? today : (met(yesterdayISO()) ? yesterdayISO() : null);

  if (!cursor) return 0;

  let streak = 0;

  while (met(cursor)) {
    streak += 1;
    cursor = shiftISO(cursor, -1);
  }

  return streak;
}

function getDailyGoal() {
  return normalizeDailyGoal(state.dailyGoal);
}

function getStreak() {
  return computeStreak(state.days, getDailyGoal());
}

function getTodayXp() {
  const days = normalizeDays(state.days);
  return days[todayISO()] || 0;
}

function addXp(amount) {
  const gained = Math.max(0, Math.floor(Number(amount) || 0));
  const days = normalizeDays(state.days);
  const today = todayISO();

  if (gained > 0) {
    days[today] = (days[today] || 0) + gained;
    state.days = days;
    state.xp = (Number(state.xp) || 0) + gained;
  } else {
    state.days = days;
  }

  state.streak = getStreak();
}

function recordAnswer(ok) {
  const answers = normalizeAnswers(state.answers);
  answers.total += 1;
  if (ok) answers.correct += 1;
  state.answers = answers;
  saveState();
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
    .replace(/\s+/g, ' ')
    .trim();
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

function pushHistoryListening() {
  try {
    const entry = { page: 'listening' };

    if (history.state && (history.state.page === 'lesson' || history.state.page === 'listening' || history.state.page === 'mistakes')) {
      history.replaceState(entry, '');
    } else {
      history.pushState(entry, '');
    }
  } catch (e) {
    // ignore
  }
}

function pushHistoryMistakes() {
  try {
    const entry = { page: 'mistakes' };

    if (history.state && (history.state.page === 'lesson' || history.state.page === 'listening' || history.state.page === 'mistakes')) {
      history.replaceState(entry, '');
    } else {
      history.pushState(entry, '');
    }
  } catch (e) {
    // ignore
  }
}

function pushHistoryProfile() {
  try {
    const entry = { page: 'profile' };

    if (history.state && (history.state.page === 'lesson' || history.state.page === 'listening' || history.state.page === 'mistakes' || history.state.page === 'profile')) {
      history.replaceState(entry, '');
    } else {
      history.pushState(entry, '');
    }
  } catch (e) {
    // ignore
  }
}

function pushHistoryTraining() {
  try {
    const entry = { page: 'training' };

    if (history.state && (history.state.page === 'lesson' || history.state.page === 'listening' || history.state.page === 'mistakes' || history.state.page === 'profile' || history.state.page === 'training')) {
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
    if (history.state && (history.state.page === 'lesson' || history.state.page === 'listening' || history.state.page === 'mistakes' || history.state.page === 'profile' || history.state.page === 'training')) {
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
    listeningState = null;
    profileMonth = null;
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
      if (typeof state.xp !== 'number' || !isFinite(state.xp) || state.xp < 0) {
        state.xp = 0;
      }
      if (typeof state.devMode !== 'boolean') {
        state.devMode = false;
      }
      state.listening = normalizeListeningStats(state.listening);
      state.mistakes = normalizeMistakes(state.mistakes);
      state.dailyGoal = normalizeDailyGoal(state.dailyGoal);
      state.days = normalizeDays(state.days);
      state.answers = normalizeAnswers(state.answers);
      state.streak = computeStreak(state.days, state.dailyGoal);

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
  } else if (view.name === 'listening') {
    renderListening();
    bindListening();
  } else if (view.name === 'listening-result') {
    renderListeningResult();
    bindListeningResult();
  } else if (view.name === 'mistakes-result') {
    renderMistakesResult();
    bindMistakesResult();
  } else if (view.name === 'profile') {
    renderProfile();
    bindProfile();
  } else if (view.name === 'training-result') {
    renderTrainingResult();
    bindTrainingResult();
  }
}

function renderInstallCard() {
  return `
    <div class="card install-card">
      <h3>📲 Установка на телефон</h3>
      <p class="muted">Добавь приложение на экран «Домой» — оно откроется без адресной строки и будет работать офлайн после первого запуска.</p>

      <details class="install-guide">
        <summary>iPhone и iPad (Safari)</summary>
        <ol>
          <li>Открой эту страницу в Safari.</li>
          <li>Нажми кнопку «Поделиться» (квадрат со стрелкой вверх).</li>
          <li>Выбери «На экран „Домой“».</li>
          <li>Нажми «Добавить» — на экране появится иконка Italiano.</li>
        </ol>
      </details>

      <details class="install-guide">
        <summary>Android (Chrome)</summary>
        <ol>
          <li>Открой эту страницу в Chrome.</li>
          <li>Нажми меню (три точки) в правом верхнем углу.</li>
          <li>Выбери «Установить приложение» или «Добавить на главный экран».</li>
          <li>Подтверди установку — иконка появится на главном экране.</li>
        </ol>
      </details>
    </div>
  `;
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
  const streak = getStreak();

  app.innerHTML = `
    <div class="container">
      <div class="topbar">
        <div class="stat">⚡ ${state.xp} XP</div>
        <div class="stat">🔥 ${streak} дн.</div>
        <div class="stat">✅ ${completedCount}/${lessons.length}</div>
        <button class="stat stat-btn" data-profile type="button">📊 Профиль</button>
      </div>

      <div class="card">
        <h1>Italiano A0–A2</h1>
        <p>
          Полный каркас курса. Строгий режим урока: 5 сердец.
          Ошибки уменьшают XP. Подсказка стоит 1 сердечко.
        </p>
      </div>

      ${renderTrainingCard()}

      ${renderMistakesCard()}

      ${renderListeningCard()}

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

      ${renderInstallCard()}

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

  const listeningButton = document.querySelector('[data-listening]');
  if (listeningButton) {
    listeningButton.addEventListener('click', startListening);
  }

  const mistakesButton = document.querySelector('[data-mistakes]');
  if (mistakesButton) {
    mistakesButton.addEventListener('click', () => startMistakesSession(true));
  }

  const trainingButton = document.querySelector('[data-training]');
  if (trainingButton) {
    trainingButton.addEventListener('click', () => startTrainingSession(true));
  }

  const profileButton = document.querySelector('[data-profile]');
  if (profileButton) {
    profileButton.addEventListener('click', openProfile);
  }
}

function toggleDevMode() {
  state.devMode = !state.devMode;
  saveState();
  render();
}

const MISTAKES_SESSION_ID = '__mistakes__';

function getMistakeEntries() {
  return normalizeMistakes(state.mistakes);
}

function recordCurrentMistake() {
  if (!currentLesson || !lessonState) return;
  if (currentLesson.isMistakesSession) return;
  if (!lessonExists(currentLesson.id)) return;

  const lesson = window.LESSONS[currentLesson.id];
  if (!lesson || !Array.isArray(lesson.exercises)) return;
  if (!lesson.exercises[lessonState.exerciseIndex]) return;

  const entries = getMistakeEntries();
  const exists = entries.some(entry => {
    return entry.lessonId === currentLesson.id && entry.exerciseIndex === lessonState.exerciseIndex;
  });

  if (!exists) {
    entries.push({
      lessonId: currentLesson.id,
      exerciseIndex: lessonState.exerciseIndex
    });
  }

  state.mistakes = entries;
  saveState();
}

function clearCurrentMistake() {
  if (!currentLesson || !lessonState) return;
  if (!currentLesson.isMistakesSession) return;

  const source = Array.isArray(currentLesson.sources)
    ? currentLesson.sources[lessonState.exerciseIndex]
    : null;

  if (!source) return;

  state.mistakes = getMistakeEntries().filter(entry => {
    return !(entry.lessonId === source.lessonId && entry.exerciseIndex === source.exerciseIndex);
  });
  saveState();
}

function renderMistakesCard() {
  const count = getMistakeEntries().length;
  if (!count) return '';

  return `
    <div class="card">
      <h2>🔁 Повторить ошибки (${count})</h2>
      <p class="muted">Упражнения из уроков, где ты ошибался. В сессии обычные сердца и XP, а правильно решённое упражнение убирается из списка.</p>
      <button class="btn btn-blue" data-mistakes type="button">
        Начать повторение
      </button>
    </div>
  `;
}

function startMistakesSession(push) {
  const entries = getMistakeEntries();
  const exercises = [];
  const sources = [];

  for (const entry of entries) {
    const lesson = window.LESSONS[entry.lessonId];
    const exercise = lesson && Array.isArray(lesson.exercises)
      ? lesson.exercises[entry.exerciseIndex]
      : null;

    if (!exercise) continue;

    exercises.push(exercise);
    sources.push({ lessonId: entry.lessonId, exerciseIndex: entry.exerciseIndex });
  }

  if (!exercises.length) {
    goHome();
    return;
  }

  currentLesson = {
    id: MISTAKES_SESSION_ID,
    title: 'Повторение ошибок',
    xp: 0,
    theory: [],
    exercises,
    sources,
    isMistakesSession: true
  };

  lessonState = {
    phase: 'exercise',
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
    pushHistoryMistakes();
  }

  loadExercise();
  render();
}

const TRAINING_SESSION_ID = '__training__';
const TRAINING_MIN_SIZE = 10;
const TRAINING_MAX_SIZE = 15;

function getTrainingPool() {
  const pool = [];
  const lessons = window.LESSONS || {};

  if (!Array.isArray(state.completedLessons)) return pool;

  for (const lessonId of state.completedLessons) {
    const lesson = lessons[lessonId];
    if (!lesson || !Array.isArray(lesson.exercises)) continue;

    for (const exercise of lesson.exercises) {
      if (exercise) pool.push(exercise);
    }
  }

  return pool;
}

function buildTrainingExercises() {
  const pool = getTrainingPool();
  if (!pool.length) return [];

  let count = pool.length;

  if (pool.length >= TRAINING_MIN_SIZE) {
    count = TRAINING_MIN_SIZE + Math.floor(Math.random() * (TRAINING_MAX_SIZE - TRAINING_MIN_SIZE + 1));
  }

  return shuffle(pool).slice(0, Math.min(count, pool.length));
}

function renderTrainingCard() {
  const ready = getTrainingPool().length > 0;

  return `
    <div class="card training-card">
      <h2>🎲 Тренировка</h2>
      <p class="muted">Случайные 10–15 упражнений из уже пройденных уроков — только закрепление пройденного.</p>
      <button class="btn ${ready ? 'btn-green' : 'btn-disabled'}" data-training type="button" ${ready ? '' : 'disabled'}>
        Тренировка
      </button>
      ${ready ? '' : '<p class="muted training-hint">Пройди хотя бы один урок — упражнения из него появятся здесь.</p>'}
    </div>
  `;
}

function startTrainingSession(push) {
  const exercises = buildTrainingExercises();

  if (!exercises.length) {
    goHome();
    return;
  }

  currentLesson = {
    id: TRAINING_SESSION_ID,
    title: 'Тренировка',
    xp: 0,
    theory: [],
    exercises,
    isTrainingSession: true
  };

  lessonState = {
    phase: 'exercise',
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
    pushHistoryTraining();
  }

  loadExercise();
  render();
}

function completeTrainingSession() {
  if (!currentLesson || !lessonState) return;

  const total = currentLesson.exercises.length;
  const baseXp = Math.max(5, total * 2);
  let earned = Math.max(5, baseXp - lessonState.mistakes * 2);

  if (lessonState.mistakes === 0) {
    earned += 5;
  }

  addXp(earned);
  saveState();

  view = {
    name: 'training-result',
    earned,
    perfect: lessonState.mistakes === 0,
    total
  };
}

function renderTrainingResult() {
  app.innerHTML = `
    <div class="container">
      <div class="card">
        <h1>${view.perfect ? 'Идеально! 🎉' : 'Тренировка завершена 🎲'}</h1>
        <p><b>Упражнений: ${view.total}</b></p>
        <p><b>+${view.earned} XP</b></p>
        <p>Всего XP: ${state.xp}</p>
        <p>Серия: ${getStreak()} дн.</p>
        <p>Ошибок за тренировку: ${lessonState ? lessonState.mistakes : 0}</p>
      </div>

      <button class="btn btn-green" data-home type="button">
        На главную
      </button>
    </div>
  `;
}

function bindTrainingResult() {
  const homeButton = document.querySelector('[data-home]');
  if (homeButton) {
    homeButton.addEventListener('click', goBackToHome);
  }
}

function openProfile() {
  const now = new Date();
  profileMonth = { year: now.getFullYear(), month: now.getMonth() };
  view = { name: 'profile' };
  pushHistoryProfile();
  render();
}

function setDailyGoal(value) {
  state.dailyGoal = normalizeDailyGoal(value);
  state.streak = getStreak();
  saveState();
  render();
}

function shiftProfileMonth(delta) {
  if (!profileMonth) return;

  const date = new Date(profileMonth.year, profileMonth.month + delta, 1);
  const now = new Date();

  if (date.getFullYear() * 12 + date.getMonth() > now.getFullYear() * 12 + now.getMonth()) {
    return;
  }

  profileMonth = { year: date.getFullYear(), month: date.getMonth() };
  render();
}

function renderCalendar() {
  if (!profileMonth) {
    const now = new Date();
    profileMonth = { year: now.getFullYear(), month: now.getMonth() };
  }

  const year = profileMonth.year;
  const month = profileMonth.month;
  const days = normalizeDays(state.days);
  const goal = getDailyGoal();
  const today = todayISO();
  const now = new Date();
  const currentKey = now.getFullYear() * 12 + now.getMonth();
  const monthKey = year * 12 + month;
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstWeekday; i++) {
    cells.push('<div class="calendar-day empty"></div>');
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${year}-${pad(month + 1)}-${pad(day)}`;
    const xp = days[iso] || 0;
    const classes = ['calendar-day'];

    if (xp > 0) classes.push('studied');
    if (xp >= goal) classes.push('goal');
    if (iso === today) classes.push('today');
    if (iso > today) classes.push('future');

    const title = xp > 0 ? `${day}: ${xp} XP` : `${day}: занятий не было`;

    cells.push(`<div class="${classes.join(' ')}" title="${escapeHtml(title)}">${day}</div>`);
  }

  return `
    <div class="card profile-calendar">
      <div class="calendar-head">
        <button type="button" class="calendar-nav" data-calendar-prev aria-label="Предыдущий месяц">‹</button>
        <h2>${MONTH_NAMES[month]} ${year}</h2>
        <button type="button" class="calendar-nav" data-calendar-next aria-label="Следующий месяц" ${monthKey >= currentKey ? 'disabled' : ''}>›</button>
      </div>
      <div class="calendar-weekdays">
        ${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(day => `<div class="calendar-weekday">${day}</div>`).join('')}
      </div>
      <div class="calendar-grid">
        ${cells.join('')}
      </div>
      <p class="muted calendar-hint">Голубым отмечены дни занятий, зелёным — дни, когда достигнута дневная цель.</p>
    </div>
  `;
}

function renderProfile() {
  const goal = getDailyGoal();
  const todayXp = getTodayXp();
  const percent = Math.min(100, Math.round(todayXp * 100 / goal));
  const streak = getStreak();
  const lessons = getAllLessons();
  const completedCount = lessons.filter(lesson => state.completedLessons.includes(lesson.id)).length;
  const answers = normalizeAnswers(state.answers);
  const accuracy = answers.total ? Math.round(answers.correct * 100 / answers.total) : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - percent / 100);
  const goalReached = todayXp >= goal;

  app.innerHTML = `
    <div class="container">
      <div class="topbar">
        <button id="profileBackBtn" class="back-btn" type="button">← Назад</button>
        <div class="stat">📊 Профиль</div>
      </div>

      <div class="card profile-today">
        <h2>Дневная цель</h2>
        <div class="goal-ring-wrap">
          <svg class="goal-ring" viewBox="0 0 120 120" role="img" aria-label="Прогресс за сегодня: ${percent}%">
            <circle class="goal-ring-bg" cx="60" cy="60" r="${radius}"></circle>
            <circle class="goal-ring-fill ${percent === 0 ? 'empty' : ''} ${goalReached ? 'done' : ''}" cx="60" cy="60" r="${radius}" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"></circle>
            <text x="60" y="57" text-anchor="middle" class="goal-ring-percent">${percent}%</text>
            <text x="60" y="76" text-anchor="middle" class="goal-ring-xp">${todayXp} / ${goal} XP</text>
          </svg>
        </div>
        <p class="${goalReached ? 'goal-done' : 'muted goal-remaining'}">
          ${goalReached
            ? `Цель на сегодня достигнута! 🔥 Серия: ${streak} дн.`
            : `Сегодня: ${todayXp} из ${goal} XP. До цели осталось ${goal - todayXp} XP.`}
        </p>
        <div class="goal-options" role="group" aria-label="Ежедневная цель по XP">
          ${DAILY_GOALS.map(value => `
            <button
              type="button"
              class="goal-option ${value === goal ? 'active' : ''}"
              data-goal="${value}"
              aria-pressed="${value === goal ? 'true' : 'false'}"
            >
              ${value} XP
            </button>
          `).join('')}
        </div>
        <p class="muted profile-note">Серия засчитывается за день, когда набрано достаточно XP для дневной цели.</p>
      </div>

      <div class="card">
        <h2>Статистика</h2>
        <div class="stats-grid">
          <div class="stat-tile">
            <div class="stat-tile-value">${state.xp}</div>
            <div class="stat-tile-label">Всего XP</div>
          </div>
          <div class="stat-tile">
            <div class="stat-tile-value">${completedCount}/${lessons.length}</div>
            <div class="stat-tile-label">Пройдено уроков</div>
          </div>
          <div class="stat-tile">
            <div class="stat-tile-value">${answers.total ? accuracy + '%' : '—'}</div>
            <div class="stat-tile-label">Точность ответов</div>
          </div>
          <div class="stat-tile">
            <div class="stat-tile-value">${streak}</div>
            <div class="stat-tile-label">Серия, дн.</div>
          </div>
        </div>
        <p class="muted profile-answers">
          ${answers.total
            ? `Правильных ответов: ${answers.correct} из ${answers.total}`
            : 'Ответов пока нет — начни урок, и точность появится здесь.'}
        </p>
      </div>

      ${renderCalendar()}
    </div>
  `;
}

function bindProfile() {
  const backButton = document.getElementById('profileBackBtn');
  if (backButton) {
    backButton.addEventListener('click', goBackToHome);
  }

  document.querySelectorAll('[data-goal]').forEach(button => {
    button.addEventListener('click', () => setDailyGoal(Number(button.dataset.goal)));
  });

  const prevButton = document.querySelector('[data-calendar-prev]');
  if (prevButton) {
    prevButton.addEventListener('click', () => shiftProfileMonth(-1));
  }

  const nextButton = document.querySelector('[data-calendar-next]');
  if (nextButton) {
    nextButton.addEventListener('click', () => shiftProfileMonth(1));
  }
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
        <div class="stat">${currentLesson.isMistakesSession ? '🔁' : currentLesson.isTrainingSession ? '🎲' : 'Задание'} ${lessonState.exerciseIndex + 1}/${currentLesson.exercises.length}</div>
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
      clearCurrentMistake();
      recordAnswer(true);
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Все пары соединены верно!'
      };
    }
  } else {
    lessonState.hearts = Math.max(0, lessonState.hearts - 1);
    lessonState.mistakes += 1;
    recordCurrentMistake();
    recordAnswer(false);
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
      clearCurrentMistake();
      recordAnswer(true);
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно!'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;
      recordCurrentMistake();
      recordAnswer(false);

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
      clearCurrentMistake();
      recordAnswer(true);
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно, нашёл ошибку.'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;
      recordCurrentMistake();
      recordAnswer(false);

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
      clearCurrentMistake();
      recordAnswer(true);
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно, нашёл ошибку.'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;
      recordCurrentMistake();
      recordAnswer(false);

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
      clearCurrentMistake();
      recordAnswer(true);
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно!'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;
      recordCurrentMistake();
      recordAnswer(false);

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
      clearCurrentMistake();
      recordAnswer(true);
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно!'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;
      recordCurrentMistake();
      recordAnswer(false);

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
      clearCurrentMistake();
      recordAnswer(true);
      lessonState.feedback = {
        ok: true,
        text: ex.explain || `Правильно: ${full}`
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;
      recordCurrentMistake();
      recordAnswer(false);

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
      clearCurrentMistake();
      recordAnswer(true);
      lessonState.feedback = {
        ok: true,
        text: ex.explain || 'Правильно!'
      };
    } else {
      lessonState.hearts = Math.max(0, lessonState.hearts - 1);
      lessonState.mistakes += 1;
      recordCurrentMistake();
      recordAnswer(false);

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

  if (currentLesson.isTrainingSession) {
    completeTrainingSession();
    return;
  }

  if (currentLesson.isMistakesSession) {
    completeMistakesSession();
    return;
  }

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

  addXp(earned);
  saveState();

  view = {
    name: 'result',
    earned,
    perfect: lessonState.mistakes === 0,
    repeated: alreadyCompleted
  };
}

function completeMistakesSession() {
  if (!currentLesson || !lessonState) return;

  const total = currentLesson.exercises.length;
  const baseXp = Math.max(5, total * 2);
  let earned = Math.max(5, baseXp - lessonState.mistakes * 2);

  if (lessonState.mistakes === 0) {
    earned += 5;
  }

  addXp(earned);
  saveState();

  view = {
    name: 'mistakes-result',
    earned,
    perfect: lessonState.mistakes === 0,
    total
  };
}

function renderMistakesResult() {
  const remaining = getMistakeEntries().length;

  app.innerHTML = `
    <div class="container">
      <div class="card">
        <h1>${view.perfect ? 'Идеально! 🎉' : 'Повторение ошибок завершено'}</h1>
        <p><b>Разобрано упражнений: ${view.total}</b></p>
        <p><b>+${view.earned} XP</b></p>
        <p>Всего XP: ${state.xp}</p>
        <p>Серия: ${getStreak()} дн.</p>
        <p>Ошибок за сессию: ${lessonState ? lessonState.mistakes : 0}</p>
        <p class="muted">
          ${remaining
            ? `В списке ошибок осталось упражнений: ${remaining}`
            : 'Список ошибок пуст — всё разобрано.'}
        </p>
      </div>

      <button class="btn btn-green" data-home type="button">
        На главную
      </button>
    </div>
  `;
}

function bindMistakesResult() {
  const homeButton = document.querySelector('[data-home]');
  if (homeButton) {
    homeButton.addEventListener('click', goBackToHome);
  }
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
        <p>Серия: ${getStreak()} дн.</p>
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
  const isMistakes = Boolean(currentLesson && currentLesson.isMistakesSession);
  const isTraining = Boolean(currentLesson && currentLesson.isTrainingSession);

  app.innerHTML = `
    <div class="container">
      <div class="card">
        <h1>Сердца закончились 💔</h1>
        <p>
          ${isMistakes
            ? 'В строгом режиме 5 ошибок или подсказок завершают повторение. Правильно решённые упражнения уже убраны из списка ошибок — попробуй оставшиеся ещё раз.'
            : isTraining
              ? 'В строгом режиме 5 ошибок или использованных подсказок завершают тренировку. Попробуй ещё раз: сначала точность, потом скорость.'
              : 'В строгом режиме 5 ошибок или использованных подсказок завершают урок. Попробуй снова: сначала точность, потом скорость.'}
        </p>
      </div>

      <button class="btn btn-red" data-retry type="button">
        ${isMistakes ? 'Повторить оставшиеся' : 'Попробовать снова'}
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
      if (currentLesson && currentLesson.isMistakesSession) {
        startMistakesSession(false);
        return;
      }

      if (currentLesson && currentLesson.isTrainingSession) {
        startTrainingSession(false);
        return;
      }

      openLesson(currentLesson.id);
    });
  }
}

const LISTENING_SESSION_SIZE = 10;

function cleanPhraseText(value) {
  return String(value || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function isItalianPhrase(text) {
  const value = String(text || '');
  if (!value) return false;
  if (/[А-Яа-яЁё]/.test(value)) return false;
  return /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(value);
}

function isRussianPhrase(text) {
  return /[А-Яа-яЁё]/.test(String(text || ''));
}

function isDictatablePhrase(phrase) {
  if (!phrase) return false;
  if (/[\/—–]/.test(phrase.it)) return false;
  if (phrase.it.length > 60) return false;
  if (phrase.it.split(/\s+/).length > 8) return false;
  return true;
}

function extractListeningPhrases() {
  const phrases = [];
  const seen = new Set();

  if (!window.LESSONS || !Array.isArray(state.completedLessons)) {
    return phrases;
  }

  const addPhrase = (itRaw, ruRaw) => {
    const it = cleanPhraseText(itRaw);
    const ru = cleanPhraseText(ruRaw);

    if (!isItalianPhrase(it) || !isRussianPhrase(ru)) return;
    if (it.length > 100 || ru.length > 140) return;
    if (/[—–]/.test(it)) return;

    const key = it.toLowerCase();
    if (seen.has(key)) return;

    seen.add(key);
    phrases.push({ it, ru });
  };

  const add = (itRaw, ruRaw) => {
    const it = cleanPhraseText(itRaw);
    const ru = cleanPhraseText(ruRaw);
    const itParts = it.split(/\s+\/\s+/);
    const ruParts = ru.split(/\s+\/\s+/);

    if (itParts.length > 1 && itParts.length === ruParts.length) {
      itParts.forEach((part, index) => addPhrase(part, ruParts[index]));
      return;
    }

    addPhrase(it, ru);
  };

  for (const lessonId of state.completedLessons) {
    const lesson = window.LESSONS[lessonId];
    if (!lesson || !Array.isArray(lesson.theory)) continue;

    for (const item of lesson.theory) {
      if (!item) continue;

      if (Array.isArray(item.examples)) {
        for (const example of item.examples) {
          if (!example || typeof example !== 'object') continue;
          add(example.it || example.italian || example.text, example.ru || example.translation);
        }
      }

      if (Array.isArray(item.dialog)) {
        for (const line of item.dialog) {
          if (!line || typeof line !== 'object') continue;
          add(line.text || line.it || line.italian, line.ru || line.translation);
        }
      }
    }
  }

  return phrases;
}

function getListeningPoolInfo() {
  const pool = extractListeningPhrases();
  const translations = [...new Set(pool.map(phrase => phrase.ru))];
  const ready = speech.supported && pool.length >= 4 && translations.length >= 4;

  let hint = '';
  if (!speech.supported) {
    hint = 'Озвучка не поддерживается на этом устройстве.';
  } else if (!pool.length) {
    hint = 'Пройди хотя бы один урок — фразы из пройденных уроков появятся здесь.';
  } else if (!ready) {
    hint = 'Нужно хотя бы 4 разные фразы из пройденных уроков — пройди ещё один урок.';
  }

  return { pool, translations, ready, hint };
}

function listeningStatsSummary() {
  const stats = state.listening || normalizeListeningStats(null);
  if (!stats.total) return '';

  const accuracy = Math.round(stats.correct * 100 / stats.total);
  const best = stats.bestPercent > 0 ? ` · лучший результат: ${stats.bestPercent}%` : '';

  return `Тренировок: ${stats.sessions} · Правильно: ${stats.correct} из ${stats.total} (${accuracy}%)${best}`;
}

function renderListeningCard() {
  const info = getListeningPoolInfo();
  const summary = listeningStatsSummary();

  return `
    <div class="card listening-card">
      <h2>🎧 Аудирование</h2>
      <p class="muted">Слушай фразы из уже пройденных уроков и выбирай перевод или вписывай то, что услышал(а).</p>
      ${summary ? `<p class="listening-summary">${escapeHtml(summary)}</p>` : ''}
      <button class="btn ${info.ready ? 'btn-blue' : 'btn-disabled'}" data-listening type="button" ${info.ready ? '' : 'disabled'}>
        Начать аудирование
      </button>
      ${info.hint ? `<p class="muted listening-hint">${escapeHtml(info.hint)}</p>` : ''}
    </div>
  `;
}

function buildListeningQuestions(pool, translations) {
  const picked = shuffle(pool).slice(0, Math.min(LISTENING_SESSION_SIZE, pool.length));
  const dictationFlags = picked.map((phrase, index) => isDictatablePhrase(phrase) && index % 2 === 1);

  if (picked.length && !dictationFlags.some(Boolean)) {
    const dictatableIndex = picked.findIndex(isDictatablePhrase);
    if (dictatableIndex !== -1) dictationFlags[dictatableIndex] = true;
  }

  return picked.map((phrase, index) => {
    if (dictationFlags[index]) {
      return { phrase, mode: 'dictate', options: [] };
    }

    const wrong = shuffle(translations.filter(ru => ru !== phrase.ru)).slice(0, 3);

    return {
      phrase,
      mode: 'translate',
      options: shuffle([phrase.ru, ...wrong])
    };
  });
}

function startListening() {
  const info = getListeningPoolInfo();
  if (!info.ready) return;

  listeningState = {
    questions: buildListeningQuestions(info.pool, info.translations),
    index: 0,
    answer: '',
    feedback: null,
    mistakes: [],
    correct: 0,
    autoPlay: true,
    earned: 0,
    percent: 0
  };

  view = { name: 'listening' };
  pushHistoryListening();
  render();
}

function currentListeningQuestion() {
  if (!listeningState) return null;
  return listeningState.questions[listeningState.index] || null;
}

function renderListening() {
  const question = currentListeningQuestion();

  if (!listeningState || !question) {
    goHome();
    return;
  }

  const total = listeningState.questions.length;
  const locked = Boolean(listeningState.feedback);
  const prompt = question.mode === 'dictate'
    ? 'Прослушай фразу и напиши, что услышал(а)'
    : 'Прослушай фразу и выбери её перевод';

  let taskHtml = '';

  if (question.mode === 'translate') {
    taskHtml = `
      <div class="options">
        ${question.options.map((option, index) => `
          <button
            type="button"
            class="option ${listeningState.answer === option ? 'selected' : ''}"
            data-listen-choice="${index}"
            ${locked ? 'disabled' : ''}
          >
            ${escapeHtml(option)}
          </button>
        `).join('')}
      </div>
    `;
  } else {
    taskHtml = `
      <input
        id="listenInput"
        class="input"
        type="text"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        placeholder="Напиши фразу по-итальянски"
        value="${escapeHtml(listeningState.answer)}"
        ${locked ? 'disabled' : ''}
      >
    `;
  }

  const feedbackHtml = listeningState.feedback
    ? `
      <div class="feedback ${listeningState.feedback.ok ? 'good' : 'bad'}">
        ${escapeHtml(listeningState.feedback.text)}
      </div>
    `
    : '';

  let actionHtml;

  if (listeningState.feedback) {
    const isLast = listeningState.index === total - 1;
    actionHtml = `
      <button id="listenNextBtn" class="btn ${listeningState.feedback.ok ? 'btn-green' : 'btn-red'}" type="button">
        ${isLast ? 'Показать результат' : 'Дальше'}
      </button>
    `;
  } else {
    const canCheck = Boolean(String(listeningState.answer || '').trim());
    actionHtml = `
      <button id="listenCheckBtn" class="btn btn-green ${canCheck ? '' : 'btn-disabled'}" type="button" ${canCheck ? '' : 'disabled'}>
        Проверить
      </button>
    `;
  }

  app.innerHTML = `
    <div class="container">
      <div class="topbar">
        <button id="listenExitBtn" class="back-btn" type="button">← Выход</button>
        <div class="stat">🎧 ${listeningState.index + 1}/${total}</div>
      </div>

      <div class="card">
        <h2>${prompt}</h2>
        <button
          id="listenRepeatBtn"
          class="btn btn-blue listen-repeat-btn"
          type="button"
          aria-label="Прослушать ещё раз"
          title="Прослушать ещё раз"
        >
          ${SPEAK_ICON}<span>Повторить</span>
        </button>
        ${taskHtml}
      </div>

      ${feedbackHtml}
      ${actionHtml}
    </div>
  `;
}

function bindListening() {
  const exitButton = document.getElementById('listenExitBtn');
  if (exitButton) {
    exitButton.addEventListener('click', confirmListeningExit);
  }

  const repeatButton = document.getElementById('listenRepeatBtn');
  if (repeatButton) {
    repeatButton.addEventListener('click', () => {
      const question = currentListeningQuestion();
      if (question) {
        speakText(question.phrase.it, repeatButton, { restart: true });
      }
    });
  }

  document.querySelectorAll('[data-listen-choice]').forEach(button => {
    button.addEventListener('click', () => {
      if (!listeningState || listeningState.feedback) return;

      const question = currentListeningQuestion();
      if (!question) return;

      const option = question.options[Number(button.dataset.listenChoice)];
      if (option === undefined) return;

      listeningState.answer = option;
      render();
    });
  });

  const input = document.getElementById('listenInput');
  if (input) {
    input.addEventListener('input', () => {
      if (!listeningState) return;

      listeningState.answer = input.value;

      const checkButton = document.getElementById('listenCheckBtn');
      if (checkButton) {
        const enabled = Boolean(listeningState.answer.trim());
        checkButton.disabled = !enabled;
        checkButton.classList.toggle('btn-disabled', !enabled);
      }
    });

    input.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return;
      if (!listeningState || listeningState.feedback) return;
      if (!String(listeningState.answer || '').trim()) return;

      event.preventDefault();
      checkListeningAnswer();
    });
  }

  const checkButton = document.getElementById('listenCheckBtn');
  if (checkButton) {
    checkButton.addEventListener('click', checkListeningAnswer);
  }

  const nextButton = document.getElementById('listenNextBtn');
  if (nextButton) {
    nextButton.addEventListener('click', nextListeningQuestion);
  }

  if (listeningState && listeningState.autoPlay) {
    listeningState.autoPlay = false;

    const question = currentListeningQuestion();
    if (question && repeatButton) {
      speakText(question.phrase.it, repeatButton, { restart: true });
    }
  }
}

function checkListeningAnswer() {
  if (!listeningState || listeningState.feedback) return;

  const question = currentListeningQuestion();
  if (!question) return;

  const userAnswer = String(listeningState.answer || '').trim();
  if (!userAnswer) return;

  const ok = question.mode === 'translate'
    ? userAnswer === question.phrase.ru
    : normalize(userAnswer) === normalize(question.phrase.it);

  recordAnswer(ok);

  if (ok) {
    listeningState.correct += 1;
    listeningState.feedback = {
      ok: true,
      text: `Правильно! ${question.phrase.it} — ${question.phrase.ru}`
    };
  } else {
    listeningState.mistakes.push({
      it: question.phrase.it,
      ru: question.phrase.ru,
      userAnswer,
      mode: question.mode
    });

    listeningState.feedback = {
      ok: false,
      text: question.mode === 'translate'
        ? `Правильный перевод: ${question.phrase.ru}. Фраза: ${question.phrase.it}. Ты выбрал(а): ${userAnswer}`
        : `Ты написал(а): ${userAnswer}. Правильно: ${question.phrase.it} — ${question.phrase.ru}`
    };
  }

  render();
}

function nextListeningQuestion() {
  if (!listeningState || !listeningState.feedback) return;

  if (listeningState.index + 1 < listeningState.questions.length) {
    listeningState.index += 1;
    listeningState.answer = '';
    listeningState.feedback = null;
    listeningState.autoPlay = true;
    render();
    return;
  }

  finishListening();
}

function finishListening() {
  if (!listeningState) return;

  const total = listeningState.questions.length;
  const correct = listeningState.correct;
  const percent = total ? Math.round(correct * 100 / total) : 0;
  const earned = correct * 2 + (total > 0 && correct === total ? 5 : 0);
  const stats = normalizeListeningStats(state.listening);

  stats.sessions += 1;
  stats.correct += correct;
  stats.total += total;
  stats.bestPercent = Math.max(stats.bestPercent, percent);
  stats.lastDate = todayISO();

  state.listening = stats;
  addXp(earned);
  saveState();

  listeningState.earned = earned;
  listeningState.percent = percent;

  view = { name: 'listening-result' };
  render();
}

function renderListeningResult() {
  if (!listeningState) {
    goHome();
    return;
  }

  const total = listeningState.questions.length;
  const correct = listeningState.correct;
  const percent = listeningState.percent;
  const stats = state.listening || normalizeListeningStats(null);
  const accuracy = stats.total ? Math.round(stats.correct * 100 / stats.total) : 0;

  const mistakesHtml = listeningState.mistakes.length
    ? `
      <div class="card listening-review">
        <h2>Разбор ошибок</h2>
        ${listeningState.mistakes.map(mistake => `
          <div class="listen-mistake">
            <div class="listen-mistake-phrase">
              <b>${escapeHtml(mistake.it)}</b>
              ${speakButton(mistake.it)}
            </div>
            <div class="muted">${escapeHtml(mistake.ru)}</div>
            <div class="listen-mistake-answer">
              ${mistake.mode === 'translate' ? 'Выбрано' : 'Написано'}: ${escapeHtml(mistake.userAnswer || '—')}
            </div>
          </div>
        `).join('')}
      </div>
    `
    : `
      <div class="card listening-review">
        <h2>Разбор ошибок</h2>
        <p>Ошибок нет — отличная работа! 🎉</p>
      </div>
    `;

  app.innerHTML = `
    <div class="container">
      <div class="card">
        <h1>Аудирование завершено 🎧</h1>
        <p><b>Правильно: ${correct} из ${total} (${percent}%)</b></p>
        <p><b>+${listeningState.earned} XP</b></p>
        <p>Всего XP: ${state.xp}</p>
        <p class="muted">За все тренировки: ${stats.correct} из ${stats.total} (${accuracy}%), лучший результат — ${stats.bestPercent}%</p>
      </div>

      ${mistakesHtml}

      <button class="btn btn-green" data-listening-retry type="button">Ещё раз</button>
      <button class="btn btn-blue" data-home type="button">На главную</button>
    </div>
  `;
}

function bindListeningResult() {
  const retryButton = document.querySelector('[data-listening-retry]');
  if (retryButton) {
    retryButton.addEventListener('click', startListening);
  }

  const homeButton = document.querySelector('[data-home]');
  if (homeButton) {
    homeButton.addEventListener('click', goBackToHome);
  }
}

function confirmListeningExit() {
  if (!listeningState) {
    goHome();
    return;
  }

  const started = listeningState.index > 0 || Boolean(listeningState.feedback);

  if (!started || confirm('Выйти из аудирования? Результат этой тренировки не сохранится.')) {
    goBackToHome();
  }
}

function goHome() {
  try {
    if (history.state && (history.state.page === 'lesson' || history.state.page === 'listening' || history.state.page === 'mistakes' || history.state.page === 'profile' || history.state.page === 'training')) {
      history.replaceState(null, '');
    }
  } catch (e) {
    // ignore
  }

  profileMonth = null;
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

  if (currentLesson && currentLesson.isMistakesSession) {
    if (confirm('Выйти из повторения? Уже правильно решённые упражнения убраны из списка ошибок, оставшиеся сохранятся.')) {
      goBackToHome();
    }
    return;
  }

  if (currentLesson && currentLesson.isTrainingSession) {
    if (confirm('Выйти из тренировки? Результат этой тренировки не сохранится.')) {
      goBackToHome();
    }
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

if (speech.supported) {
  loadSpeechVoices();
}

render();
