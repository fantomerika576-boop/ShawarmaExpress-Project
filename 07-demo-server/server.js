// ============================================================
// Shawarma Express — demo-server
// ------------------------------------------------------------
// Той самий контракт ендпоінтів, що описаний в 04-backend-api/docs/API.md,
// але без Prisma/PostgreSQL — усі дані в пам'яті процесу (скидаються при
// перезапуску). Створено для миттєвого запуску без Docker: `npm install &&
// npm start`. Адмін-панель (05-admin-panel) та клієнтський веб-прототип
// підключені саме до цього сервера в конфігурації "запустити зараз".
//
// Це НЕ заміна бойового бекенду — просто спосіб показати наскрізний
// робочий флоу (гість → сервер → адмінка) без інфраструктурного порогу входу.
// ============================================================

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const store = require('./data/store');
const odoo = require('./odoo-client');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const DELIVERY_FEE = 39;

const ORDER_STATUS_ORDER = ['ACCEPTED', 'PREPARING', 'READY', 'IN_PROGRESS', 'COMPLETED'];

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function serializeMenuItem(item, { pointId } = {}) {
  const stopped = pointId ? store.stopLists.some((s) => s.pointId === pointId && s.menuItemId === item.id) : false;
  return { ...item, isOutOfStock: stopped };
}

function serializeMenuItemAdmin(item) {
  const stopLists = store.stopLists
    .filter((s) => s.menuItemId === item.id)
    .map((s) => ({ pointId: s.pointId, point: store.points.find((p) => p.id === s.pointId) }));
  return { ...item, stopLists };
}

// ==================== MENU ====================

app.get('/api/v1/categories', (req, res) => {
  res.json([...store.categories].sort((a, b) => a.sortOrder - b.sortOrder));
});

app.post('/api/v1/categories', (req, res) => {
  const { name, sortOrder = 0 } = req.body;
  if (!name) return res.status(400).json({ message: "Вкажіть назву категорії" });
  const category = { id: store.genId('cat'), name, sortOrder };
  store.categories.push(category);
  res.status(201).json(category);
});

app.patch('/api/v1/categories/:id', (req, res) => {
  const category = store.categories.find((c) => c.id === req.params.id);
  if (!category) return res.status(404).json({ message: 'Категорію не знайдено' });
  Object.assign(category, req.body);
  res.json(category);
});

app.delete('/api/v1/categories/:id', (req, res) => {
  const idx = store.categories.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Категорію не знайдено' });
  const hasItems = store.menuItems.some((i) => i.categoryId === req.params.id);
  if (hasItems) return res.status(400).json({ message: 'Неможливо видалити категорію, поки в ній є позиції меню' });
  store.categories.splice(idx, 1);
  res.status(204).end();
});

app.get('/api/v1/menu-items/admin', (req, res) => {
  const { categoryId } = req.query;
  let items = store.menuItems;
  if (categoryId) items = items.filter((i) => i.categoryId === categoryId);
  res.json(items.map(serializeMenuItemAdmin));
});

app.get('/api/v1/menu-items', (req, res) => {
  const { categoryId, pointId } = req.query;
  let items = store.menuItems.filter((i) => i.isActive);
  if (categoryId) items = items.filter((i) => i.categoryId === categoryId);
  res.json(items.map((i) => serializeMenuItem(i, { pointId })));
});

app.get('/api/v1/menu-items/:id', (req, res) => {
  const item = store.menuItems.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Позицію меню не знайдено' });
  res.json(item);
});

app.post('/api/v1/menu-items', (req, res) => {
  const { categoryId, name, description = '', sizes, addons = [] } = req.body;
  if (!categoryId || !name || !Array.isArray(sizes) || sizes.length === 0) {
    return res.status(400).json({ message: 'Вкажіть категорію, назву і хоча б один розмір' });
  }
  const item = { id: store.genId('item'), categoryId, name, description, isActive: true, sizes, addons };
  store.menuItems.push(item);
  res.status(201).json(item);
});

app.patch('/api/v1/menu-items/:id', (req, res) => {
  const item = store.menuItems.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Позицію меню не знайдено' });
  Object.assign(item, req.body);
  res.json(item);
});

app.patch('/api/v1/menu-items/:id/active', (req, res) => {
  const item = store.menuItems.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Позицію меню не знайдено' });
  item.isActive = !!req.body.isActive;
  res.json(item);
});

app.delete('/api/v1/menu-items/:id', (req, res) => {
  const idx = store.menuItems.findIndex((i) => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Позицію меню не знайдено' });
  store.menuItems.splice(idx, 1);
  res.status(204).end();
});

app.post('/api/v1/menu-items/:id/stop-list/:pointId', (req, res) => {
  const { id, pointId } = req.params;
  if (!store.stopLists.some((s) => s.pointId === pointId && s.menuItemId === id)) {
    store.stopLists.push({ pointId, menuItemId: id });
  }
  res.status(201).json({ pointId, menuItemId: id });
});

app.delete('/api/v1/menu-items/:id/stop-list/:pointId', (req, res) => {
  const { id, pointId } = req.params;
  store.stopLists = store.stopLists.filter((s) => !(s.pointId === pointId && s.menuItemId === id));
  res.status(204).end();
});

// ==================== POINTS ====================

app.get('/api/v1/points/admin', (req, res) => res.json(store.points));
app.get('/api/v1/points', (req, res) => res.json(store.points.filter((p) => p.isActive)));

app.get('/api/v1/points/:id', (req, res) => {
  const point = store.points.find((p) => p.id === req.params.id);
  if (!point) return res.status(404).json({ message: 'Точку не знайдено' });
  res.json(point);
});

app.post('/api/v1/points', (req, res) => {
  const point = { id: store.genId('point'), isActive: true, deliveryRadiusKm: 6, ...req.body };
  store.points.push(point);
  res.status(201).json(point);
});

app.patch('/api/v1/points/:id', (req, res) => {
  const point = store.points.find((p) => p.id === req.params.id);
  if (!point) return res.status(404).json({ message: 'Точку не знайдено' });
  Object.assign(point, req.body);
  res.json(point);
});

app.delete('/api/v1/points/:id', (req, res) => {
  const idx = store.points.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Точку не знайдено' });
  store.points.splice(idx, 1);
  res.status(204).end();
});

app.post('/api/v1/points/delivery/check-zone', (req, res) => {
  const { latitude, longitude } = req.body;
  const active = store.points.filter((p) => p.isActive);
  let nearest = null;
  for (const point of active) {
    const distanceKm = haversineKm(latitude, longitude, point.latitude, point.longitude);
    if (!nearest || distanceKm < nearest.distanceKm) nearest = { point, distanceKm };
  }
  if (!nearest) return res.json({ deliverable: false, reason: 'Немає активних точок' });
  const deliverable = nearest.distanceKm <= nearest.point.deliveryRadiusKm;
  res.json({
    deliverable,
    nearestPointId: nearest.point.id,
    nearestPointName: nearest.point.name,
    distanceKm: Math.round(nearest.distanceKm * 10) / 10,
    reason: deliverable ? null : 'Адреса поза зоною доставки найближчої точки',
  });
});

// ==================== ORDERS ====================

app.post('/api/v1/orders', async (req, res) => {
  const { mode, pointId, deliveryAddress, contactName, contactPhone, paymentMethod, lines } = req.body;

  if (!contactName || !contactName.trim()) return res.status(400).json({ message: "Вкажіть ім'я" });
  if (!contactPhone || contactPhone.replace(/\D/g, '').length < 10) return res.status(400).json({ message: 'Вкажіть коректний номер телефону' });

  if (mode === 'PICKUP' && !pointId) return res.status(400).json({ message: 'Для самовивозу потрібно вказати точку' });
  if (mode === 'DELIVERY' && !deliveryAddress) return res.status(400).json({ message: 'Для доставки потрібно вказати адресу' });
  if (!Array.isArray(lines) || lines.length === 0) return res.status(400).json({ message: 'Кошик порожній' });

  let subtotal = 0;
  const resolvedLines = [];

  for (const line of lines) {
    const menuItem = store.menuItems.find((i) => i.id === line.menuItemId);
    if (!menuItem || !menuItem.isActive) return res.status(400).json({ message: `Позиція ${line.menuItemId} недоступна` });

    if (mode === 'PICKUP' && pointId) {
      const stopped = store.stopLists.some((s) => s.pointId === pointId && s.menuItemId === line.menuItemId);
      if (stopped) return res.status(400).json({ message: `Позиція "${menuItem.name}" тимчасово недоступна на обраній точці` });
    }

    const size = menuItem.sizes.find((s) => s.label === line.sizeLabel);
    if (!size) return res.status(400).json({ message: `Розмір "${line.sizeLabel}" недоступний для "${menuItem.name}"` });

    const selectedAddons = menuItem.addons.filter((a) => (line.addonNames || []).includes(a.name));
    const addonsTotal = selectedAddons.reduce((s, a) => s + a.price, 0);
    const unitPrice = size.price + addonsTotal;
    const totalPrice = unitPrice * line.quantity;

    subtotal += totalPrice;
    resolvedLines.push({
      id: store.genId('line'),
      menuItemId: menuItem.id,
      name: menuItem.name,
      sizeLabel: size.label,
      addonsSnapshot: selectedAddons,
      quantity: line.quantity,
      unitPrice,
      totalPrice,
    });
  }

  const deliveryFee = mode === 'DELIVERY' ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;
  const point = pointId ? store.points.find((p) => p.id === pointId) : null;

  const order = {
    id: store.genId('order'),
    orderNumber: store.nextOrderNumber(),
    mode,
    pointId: pointId || null,
    point: point || null,
    deliveryAddress: deliveryAddress || null,
    contactName,
    contactPhone,
    status: 'ACCEPTED',
    paymentMethod,
    paymentStatus: paymentMethod === 'CASH' ? 'NOT_REQUIRED' : 'PENDING',
    subtotal,
    deliveryFee,
    total,
    lines: resolvedLines,
    createdAt: new Date().toISOString(),
  };

  store.orders.unshift(order);

  // Інтеграція з Odoo: створюємо (або знаходимо за телефоном) контакт клієнта
  // в res.partner. Якщо Odoo недоступна — замовлення все одно оформлюється,
  // помилка інтеграції лише додається в odooSync для діагностики.
  try {
    const partner = await odoo.createOrFindPartner(contactName, contactPhone);
    order.odooSync = { ok: true, partnerId: partner.id, created: partner.created };
    console.log(`[Odoo] Контакт ${partner.created ? 'створено' : 'знайдено'}: partner id=${partner.id} (${contactName})`);
  } catch (e) {
    order.odooSync = { ok: false, error: e.message };
    console.error(`[Odoo] Не вдалося синхронізувати контакт: ${e.message}`);
  }

  res.status(201).json(order);
});

app.get('/api/v1/orders', (req, res) => {
  const { pointId, status } = req.query;
  let orders = store.orders;
  if (pointId) orders = orders.filter((o) => o.pointId === pointId);
  if (status) orders = orders.filter((o) => o.status === status);
  res.json(orders);
});

app.get('/api/v1/orders/:id', (req, res) => {
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Замовлення не знайдено' });
  res.json(order);
});

app.patch('/api/v1/orders/:id/status', (req, res) => {
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Замовлення не знайдено' });
  order.status = req.body.status;
  res.json(order);
});

// ==================== STATIC: клієнтський веб-прототип ====================
// Підключений до цього ж сервера — весь флоу (гість → сервер → адмінка)
// працює через реальні HTTP-запити, а не через локальний JS-стан.

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log(`Shawarma Express demo-server: http://localhost:${PORT}`);
  console.log(`API:                          http://localhost:${PORT}/api/v1`);
  console.log(`Адмін-панель (окремо):        npm run dev у 05-admin-panel (проксує сюди)`);
});
