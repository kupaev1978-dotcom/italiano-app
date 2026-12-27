'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const sandbox = { window: {} };
vm.createContext(sandbox);

function load(rel) {
  const code = fs.readFileSync(path.join(root, rel), 'utf8');
  vm.runInContext(code, sandbox, { filename: rel });
}

load('data/course.js');

const course = sandbox.window.COURSE;
const issues = [];

if (!course || !Array.isArray(course.levels)) {
  console.error('course.js: window.COURSE.levels not found');
  process.exit(1);
}

const metaIds = [];

for (const level of course.levels) {
  for (const unit of level.units) {
    for (const lesson of unit.lessons) {
      if (metaIds.includes(lesson.id)) issues.push(`course.js: duplicate id ${lesson.id}`);
      metaIds.push(lesson.id);
    }
  }
}

const lessonFiles = fs
  .readdirSync(path.join(root, 'data/lessons'))
  .filter(f => f.endsWith('.js'))
  .map(f => f.replace(/\.js$/, ''));

for (const id of metaIds) {
  if (!lessonFiles.includes(id)) issues.push(`course.js: no file data/lessons/${id}.js`);
}

for (const id of lessonFiles) {
  if (!metaIds.includes(id)) issues.push(`data/lessons/${id}.js: not listed in course.js`);
}

for (const id of metaIds) {
  if (lessonFiles.includes(id)) load(`data/lessons/${id}.js`);
}

const lessons = sandbox.window.LESSONS || {};
const KNOWN_TYPES = ['choice', 'gap', 'fill', 'table', 'build', 'match', 'dialog-choice', 'error-choice'];

function normalizeTokens(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[.,!?;:«»"'’‘]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .sort()
    .join(' ');
}

for (const id of metaIds) {
  const data = lessons[id];
  if (!data) {
    issues.push(`${id}: lesson data not loaded`);
    continue;
  }

  if (data.id !== id) issues.push(`${id}: data.id is "${data.id}"`);
  if (!Array.isArray(data.theory) || !data.theory.length) issues.push(`${id}: no theory`);
  if (!Array.isArray(data.exercises) || !data.exercises.length) issues.push(`${id}: no exercises`);

  (data.exercises || []).forEach((ex, index) => {
    const tag = `${id} #${index + 1} [${ex.type}]`;

    if (!KNOWN_TYPES.includes(ex.type)) {
      issues.push(`${tag}: unknown type`);
      return;
    }

    if (!ex.question) issues.push(`${tag}: no question`);

    if ((ex.type === 'choice' || ex.type === 'dialog-choice') && !ex.dialog) {
      if (!Array.isArray(ex.options) || ex.options.length < 2) issues.push(`${tag}: options < 2`);
      else {
        if (!ex.options.includes(ex.answer)) issues.push(`${tag}: answer not in options`);
        if (new Set(ex.options).size !== ex.options.length) issues.push(`${tag}: duplicate options`);
      }
    }

    if (ex.type === 'gap') {
      const blanks = (String(ex.sentence || '').match(/___/g) || []).length;
      if (blanks < 1) issues.push(`${tag}: no blanks`);
      if (blanks > 1 && String(ex.answer || '').split(/\s*\/\s*/).length !== blanks) {
        issues.push(`${tag}: ${blanks} blanks but answer has a different number of parts`);
      }
      if (Array.isArray(ex.options)) {
        if (!ex.options.includes(ex.answer)) issues.push(`${tag}: answer not in options`);
        if (new Set(ex.options).size !== ex.options.length) issues.push(`${tag}: duplicate options`);
      } else if (!ex.answer) {
        issues.push(`${tag}: no answer`);
      }
    }

    if (ex.type === 'fill' || (ex.type === 'table' && !Array.isArray(ex.options))) {
      if (!ex.answer) issues.push(`${tag}: no answer`);
    }

    if (ex.type === 'table') {
      const rows = ex.rows || [];
      const row = rows[Number(ex.targetRow)];
      const column = Number(ex.targetColumn);
      if (!row || (Array.isArray(row) && row[column] === undefined)) issues.push(`${tag}: bad target cell`);
      if (Array.isArray(ex.options)) {
        if (!ex.options.includes(ex.answer)) issues.push(`${tag}: answer not in options`);
        if (new Set(ex.options).size !== ex.options.length) issues.push(`${tag}: duplicate options`);
      }
    }

    if (ex.type === 'build') {
      if (!ex.answer) issues.push(`${tag}: no answer`);
      if (!Array.isArray(ex.words) || !ex.words.length) issues.push(`${tag}: no words`);
      else if (normalizeTokens(ex.words.join(' ')) !== normalizeTokens(ex.answer)) {
        issues.push(`${tag}: words do not match answer`);
      }
    }

    if (ex.type === 'match') {
      const pairs = ex.pairs || [];
      if (pairs.length < 2) issues.push(`${tag}: pairs < 2`);
      else {
        const lefts = pairs.map(p => p.left);
        const rights = pairs.map(p => p.right);
        if (new Set(lefts).size !== lefts.length) issues.push(`${tag}: duplicate left labels`);
        if (new Set(rights).size !== rights.length) issues.push(`${tag}: duplicate right labels`);
      }
    }

    if (ex.type === 'error-choice') {
      if (Array.isArray(ex.tokens) && ex.tokens.length) {
        const ids = ex.tokens.map((t, i) => String(t.id || i));
        if (!ids.includes(String(ex.answer))) issues.push(`${tag}: answer token not found`);
        if (ex.tokens.some(t => !t.text)) issues.push(`${tag}: token without text`);
      } else {
        if (!Array.isArray(ex.options) || !ex.options.includes(ex.answer)) {
          issues.push(`${tag}: answer not in options`);
        } else if (new Set(ex.options).size !== ex.options.length) {
          issues.push(`${tag}: duplicate options`);
        }
      }
    }
  });
}

console.log(`Checked ${metaIds.length} lessons, ${Object.keys(lessons).length} loaded.`);

if (issues.length) {
  console.error(`Found ${issues.length} issue(s):`);
  issues.forEach(issue => console.error(` - ${issue}`));
  process.exit(1);
}

console.log('OK: course structure is valid.');
