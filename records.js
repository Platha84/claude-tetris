'use strict';

// Records locales: top 5, mejor combo y máximo de líneas en una partida.
// Script clásico: debe cargarse antes de game.js.

const RECORDS_KEY = 'tetris-records';
const MAX_RECORDS = 5;
const MAX_NAME_LENGTH = 12;
const DEFAULT_NAME = 'Anónimo';

// Copia en memoria, por si localStorage no está disponible
let memoryRecords = emptyRecords();

function emptyRecords() {
  return { top: [], bestCombo: 0, maxLines: 0 };
}

function isCount(value) {
  return Number.isInteger(value) && value >= 0;
}

function cleanName(name) {
  const text = typeof name === 'string' ? name.trim() : '';
  // Por caracteres, para no partir un emoji por la mitad
  return Array.from(text).slice(0, MAX_NAME_LENGTH).join('') || DEFAULT_NAME;
}

// Descarta todo lo que no tenga la forma esperada
function validateRecords(data) {
  const records = emptyRecords();
  if (!data || typeof data !== 'object') return records;
  if (Array.isArray(data.top)) {
    records.top = data.top
      .filter(e => e && isCount(e.score) && e.score > 0)
      .map(e => ({ name: cleanName(e.name), score: e.score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_RECORDS);
  }
  if (isCount(data.bestCombo)) records.bestCombo = data.bestCombo;
  if (isCount(data.maxLines)) records.maxLines = data.maxLines;
  return records;
}

function loadRecords() {
  let raw;
  try {
    raw = localStorage.getItem(RECORDS_KEY);
  } catch (e) {
    return memoryRecords;
  }
  try {
    return validateRecords(JSON.parse(raw));
  } catch (e) {
    return emptyRecords();
  }
}

function saveRecords(records) {
  memoryRecords = records;
  try { localStorage.setItem(RECORDS_KEY, JSON.stringify(records)); } catch (e) {}
}

function resetRecords() {
  saveRecords(emptyRecords());
}

function qualifiesForTop(records, score) {
  if (score <= 0) return false;
  return records.top.length < MAX_RECORDS || score > records.top[MAX_RECORDS - 1].score;
}

// Inserta en el top (en empate queda detrás) y devuelve la posición, o -1 si no entra
function insertRecord(records, name, score) {
  if (!qualifiesForTop(records, score)) return -1;
  let index = records.top.findIndex(e => score > e.score);
  if (index === -1) index = records.top.length;
  records.top.splice(index, 0, { name: cleanName(name), score });
  records.top.length = Math.min(records.top.length, MAX_RECORDS);
  return index;
}

function updateStats(combo, lineCount) {
  const records = loadRecords();
  if (combo <= records.bestCombo && lineCount <= records.maxLines) return;
  records.bestCombo = Math.max(records.bestCombo, combo);
  records.maxLines = Math.max(records.maxLines, lineCount);
  saveRecords(records);
}

function createElement(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}

// Los nombres se pintan siempre con textContent
function renderRecords(container, records, highlight = -1) {
  container.replaceChildren();
  if (records.top.length) {
    const table = createElement('table', undefined, 'records-table');
    const head = table.createTHead().insertRow();
    for (const title of ['#', 'Nombre', 'Puntos']) head.append(createElement('th', title));
    const body = table.createTBody();
    records.top.forEach((entry, i) => {
      const row = body.insertRow();
      if (i === highlight) row.className = 'record-new';
      for (const value of [i + 1, entry.name, entry.score.toLocaleString()])
        row.append(createElement('td', value));
    });
    container.append(table);
  } else {
    container.append(createElement('p', 'Todavía no hay records', 'records-empty'));
  }
  container.append(createElement('p',
    `Mejor combo: ${records.bestCombo} · Máx. líneas: ${records.maxLines}`, 'records-stats'));
}
