import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';
import { Category, MenuItem, Point, SizeOption, Addon } from '../api/types';
import { useToast } from '../components/Toast';
import MenuItemForm from '../components/MenuItemForm';

function formatPrice(n: number) {
  return `${n.toLocaleString('uk-UA')} ₴`;
}

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [points, setPoints] = useState<Point[]>([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | undefined>(undefined);
  const [stopListItemId, setStopListItemId] = useState<string | null>(null);
  const { showToast, ToastView } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, allItems, allPoints] = await Promise.all([
        api.get<Category[]>('/categories'),
        api.get<MenuItem[]>('/menu-items/admin'),
        api.get<Point[]>('/points/admin'),
      ]);
      setCategories(cats);
      setItems(allItems);
      setPoints(allPoints);
      if (!activeCategory && cats.length) setActiveCategory(cats[0].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не вдалося завантажити меню');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(data: { categoryId: string; name: string; description: string; sizes: SizeOption[]; addons: Addon[] }) {
    await api.post('/menu-items', data);
    showToast('Позицію додано');
    setFormOpen(false);
    setEditingItem(undefined);
    await load();
  }

  async function handleUpdate(data: { categoryId: string; name: string; description: string; sizes: SizeOption[]; addons: Addon[] }) {
    if (!editingItem) return;
    await api.patch(`/menu-items/${editingItem.id}`, data);
    showToast('Зміни збережено');
    setFormOpen(false);
    setEditingItem(undefined);
    await load();
  }

  async function handleToggleActive(item: MenuItem) {
    try {
      await api.patch(`/menu-items/${item.id}/active`, { isActive: !item.isActive });
      showToast(item.isActive ? `«${item.name}» вимкнено` : `«${item.name}» увімкнено`);
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Помилка');
    }
  }

  async function handleDelete(item: MenuItem) {
    if (!confirm(`Видалити «${item.name}»? Дію не можна скасувати.`)) return;
    try {
      await api.delete(`/menu-items/${item.id}`);
      showToast('Позицію видалено');
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Помилка видалення');
    }
  }

  async function handleToggleStopList(item: MenuItem, pointId: string) {
    const isStopped = item.stopLists?.some((s) => s.pointId === pointId);
    try {
      if (isStopped) {
        await api.delete(`/menu-items/${item.id}/stop-list/${pointId}`);
      } else {
        await api.post(`/menu-items/${item.id}/stop-list/${pointId}`);
      }
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Помилка стоп-листа');
    }
  }

  const filteredItems = items.filter((i) => !activeCategory || i.categoryId === activeCategory);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Меню</div>
          <div className="page-sub">Керуйте позиціями без релізу застосунку — зміни одразу видно в каталозі</div>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setEditingItem(undefined); setFormOpen(true); }}
        >
          + Нова позиція
        </button>
      </div>

      <div className="filters">
        <select value={activeCategory} onChange={(e) => setActiveCategory(e.target.value)}>
          <option value="">Усі категорії</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="loading">Завантаження…</div>
        ) : filteredItems.length === 0 ? (
          <div className="empty">Позицій у цій категорії ще немає</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Назва</th>
                <th>Ціни</th>
                <th>Статус</th>
                <th>Стоп-лист по точках</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{item.name}</div>
                    <div style={{ color: 'var(--ink-soft)', fontSize: 12 }}>{item.description}</div>
                  </td>
                  <td className="mono">
                    {item.sizes.map((s) => `${s.label}: ${formatPrice(s.price)}`).join(' · ')}
                  </td>
                  <td>
                    <button
                      className={`badge ${item.isActive ? 'badge-active' : 'badge-inactive'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => handleToggleActive(item)}
                    >
                      {item.isActive ? 'Активна' : 'Вимкнена'}
                    </button>
                  </td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => setStopListItemId(stopListItemId === item.id ? null : item.id)}>
                      {item.stopLists?.length ? `Немає на ${item.stopLists.length} точ.` : 'Скрізь у наявності'}
                    </button>
                    {stopListItemId === item.id && (
                      <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {points.map((p) => {
                          const stopped = item.stopLists?.some((s) => s.pointId === p.id);
                          return (
                            <label key={p.id} style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <input type="checkbox" checked={!!stopped} onChange={() => handleToggleStopList(item, p.id)} />
                              Немає на «{p.name}»
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => { setEditingItem(item); setFormOpen(true); }}>
                        Редагувати
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item)}>
                        Видалити
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {formOpen && (
        <MenuItemForm
          categories={categories}
          initial={editingItem}
          onClose={() => { setFormOpen(false); setEditingItem(undefined); }}
          onSave={editingItem ? handleUpdate : handleCreate}
        />
      )}

      {ToastView}
    </div>
  );
}
