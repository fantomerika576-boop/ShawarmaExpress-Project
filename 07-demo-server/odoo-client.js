// ============================================================
// Odoo integration — JSON-RPC клієнт
// ------------------------------------------------------------
// Odoo з коробки надає зовнішній API за протоколом JSON-RPC 2.0
// на ендпоінті /jsonrpc (аналог класичного XML-RPC, але простіше
// для Node.js — не потрібні додаткові npm-пакети, вистачає fetch).
//
// Використання (з server.js):
//   const odoo = require('./odoo-client');
//   await odoo.createOrFindPartner('Аліна Петренко', '+380671234567');
//
// Налаштування — через змінні середовища (див. .env.example):
//   ODOO_URL, ODOO_DB, ODOO_USERNAME, ODOO_PASSWORD
// ============================================================

const ODOO_URL = process.env.ODOO_URL || 'http://localhost:18069';
const ODOO_DB = process.env.ODOO_DB || 'odoo';
const ODOO_USERNAME = process.env.ODOO_USERNAME || 'admin';
const ODOO_PASSWORD = process.env.ODOO_PASSWORD || 'admin';

let cachedUid = null;

/**
 * Виклик будь-якого сервісу Odoo через JSON-RPC.
 * service: 'common' (логін, версія) або 'object' (execute_kw — CRUD над моделями)
 */
async function callOdoo(service, method, args) {
  const res = await fetch(`${ODOO_URL}/jsonrpc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      method: 'call',
      params: { service, method, args },
      id: Math.floor(Math.random() * 1e9),
    }),
  });

  const data = await res.json();
  if (data.error) {
    const message = data.error.data?.message || data.error.message || 'Odoo JSON-RPC error';
    throw new Error(message);
  }
  return data.result;
}

/** Авторизація — повертає uid користувача. Кешується на весь час роботи процесу. */
async function authenticate() {
  if (cachedUid) return cachedUid;
  const uid = await callOdoo('common', 'login', [ODOO_DB, ODOO_USERNAME, ODOO_PASSWORD]);
  if (!uid) throw new Error('Не вдалося авторизуватись в Odoo — перевірте ODOO_DB/ODOO_USERNAME/ODOO_PASSWORD');
  cachedUid = uid;
  return uid;
}

/** execute_kw — стандартний виклик методу моделі (create/search/write/read і т.д.) */
async function executeKw(model, method, args, kwargs = {}) {
  const uid = await authenticate();
  return callOdoo('object', 'execute_kw', [ODOO_DB, uid, ODOO_PASSWORD, model, method, args, kwargs]);
}

/**
 * Знайти контакт за телефоном або створити новий.
 * Повертає id партнера в Odoo (res.partner).
 */
async function createOrFindPartner(name, phone) {
  const existingIds = await executeKw('res.partner', 'search', [[['phone', '=', phone]]]);

  if (existingIds && existingIds.length > 0) {
    return { id: existingIds[0], created: false };
  }

  const newId = await executeKw('res.partner', 'create', [{ name, phone }]);
  return { id: newId, created: true };
}

module.exports = { createOrFindPartner, authenticate, executeKw };
