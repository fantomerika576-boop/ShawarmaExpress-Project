import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';
import { Point } from '../api/types';
import { useToast } from '../components/Toast';
import PointForm from '../components/PointForm';

export default function PointsPage() {
  const [points, setPoints] = useState<Point[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingPoint, setEditingPoint] = useState<Point | undefined>(undefined);
  const { showToast, ToastView } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPoints(await api.get<Point[]>('/points/admin'));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не вдалося завантажити точки');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(data: Omit<Point, 'id' | 'isActive'>) {
    await api.post('/points', data);
    showToast('Точку додано');
    setFormOpen(false);
    await load();
  }

  async function handleUpdate(data: Omit<Point, 'id' | 'isActive'>) {
    if (!editingPoint) return;
    await api.patch(`/points/${editingPoint.id}`, data);
    showToast('Зміни збережено');
    setFormOpen(false);
    setEditingPoint(undefined);
    await load();
  }

  async function handleToggleActive(point: Point) {
    try {
      await api.patch(`/points/${point.id}`, { isActive: !point.isActive });
      showToast(point.isActive ? `«${point.name}» тимчасово вимкнено` : `«${point.name}» знову активна`);
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Помилка');
    }
  }

  async function handleDelete(point: Point) {
    if (!confirm(`Видалити точку «${point.name}»?`)) return;
    try {
      await api.delete(`/points/${point.id}`);
      showToast('Точку видалено');
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Помилка видалення');
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Точки</div>
          <div className="page-sub">Адреси, графік роботи та радіус доставки для кожної точки</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditingPoint(undefined); setFormOpen(true); }}>
          + Нова точка
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="loading">Завантаження…</div>
        ) : points.length === 0 ? (
          <div className="empty">Точок ще немає</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Назва</th>
                <th>Адреса</th>
                <th>Графік</th>
                <th>Радіус доставки</th>
                <th>Статус</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 700 }}>{p.name}</td>
                  <td>{p.address}</td>
                  <td className="mono">{p.workingHoursFrom}–{p.workingHoursTo}</td>
                  <td className="mono">{p.deliveryRadiusKm} км</td>
                  <td>
                    <button
                      className={`badge ${p.isActive ? 'badge-active' : 'badge-inactive'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => handleToggleActive(p)}
                    >
                      {p.isActive ? 'Активна' : 'Вимкнена'}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => { setEditingPoint(p); setFormOpen(true); }}>
                        Редагувати
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p)}>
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
        <PointForm
          initial={editingPoint}
          onClose={() => { setFormOpen(false); setEditingPoint(undefined); }}
          onSave={editingPoint ? handleUpdate : handleCreate}
        />
      )}

      {ToastView}
    </div>
  );
}
