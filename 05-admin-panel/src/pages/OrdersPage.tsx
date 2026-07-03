import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';
import { Order, OrderStatus, ORDER_STATUS_LABELS, ORDER_STATUS_ORDER, Point } from '../api/types';
import { useToast } from '../components/Toast';

function formatPrice(n: number) {
  return `${n.toLocaleString('uk-UA')} ₴`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function nextStatus(status: OrderStatus): OrderStatus | null {
  const idx = ORDER_STATUS_ORDER.indexOf(status);
  if (idx === -1 || idx === ORDER_STATUS_ORDER.length - 1) return null;
  return ORDER_STATUS_ORDER[idx + 1];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [points, setPoints] = useState<Point[]>([]);
  const [pointFilter, setPointFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { showToast, ToastView } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (pointFilter) params.set('pointId', pointFilter);
      if (statusFilter) params.set('status', statusFilter);
      const query = params.toString() ? `?${params.toString()}` : '';
      const [ordersData, pointsData] = await Promise.all([
        api.get<Order[]>(`/orders${query}`),
        points.length ? Promise.resolve(points) : api.get<Point[]>('/points/admin'),
      ]);
      setOrders(ordersData);
      if (!points.length) setPoints(pointsData);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не вдалося завантажити замовлення');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointFilter, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAdvance(order: Order) {
    const next = nextStatus(order.status);
    if (!next) return;
    setUpdatingId(order.id);
    try {
      await api.patch(`/orders/${order.id}/status`, { status: next });
      showToast(`Замовлення #${order.orderNumber} → ${ORDER_STATUS_LABELS[next]}`);
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Помилка оновлення статусу');
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleCancel(order: Order) {
    if (!confirm(`Скасувати замовлення #${order.orderNumber}?`)) return;
    setUpdatingId(order.id);
    try {
      await api.patch(`/orders/${order.id}/status`, { status: 'CANCELLED' });
      showToast(`Замовлення #${order.orderNumber} скасовано`);
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Помилка скасування');
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Замовлення</div>
          <div className="page-sub">Список у реальному часі — оновлюйте статус по мірі готовності</div>
        </div>
        <button className="btn btn-secondary" onClick={load}>↻ Оновити</button>
      </div>

      <div className="filters">
        <select value={pointFilter} onChange={(e) => setPointFilter(e.target.value)}>
          <option value="">Усі точки</option>
          {points.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Усі статуси</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="loading">Завантаження…</div>
        ) : orders.length === 0 ? (
          <div className="empty">Замовлень за цим фільтром немає</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>№</th>
                <th>Час</th>
                <th>Склад</th>
                <th>Спосіб</th>
                <th>Точка / адреса</th>
                <th>Оплата</th>
                <th>Сума</th>
                <th>Статус</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const next = nextStatus(order.status);
                const isFinal = order.status === 'COMPLETED' || order.status === 'CANCELLED';
                return (
                  <tr key={order.id}>
                    <td className="mono">#{order.orderNumber}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <div className="tag-row">
                        {order.lines.map((l) => (
                          <span key={l.id} className="tag">{l.sizeLabel !== 'Стандарт' ? `${l.sizeLabel} · ` : ''}×{l.quantity}</span>
                        ))}
                      </div>
                    </td>
                    <td>{order.mode === 'DELIVERY' ? 'Доставка' : 'Самовивіз'}</td>
                    <td>{order.mode === 'DELIVERY' ? order.deliveryAddress : order.point?.name}</td>
                    <td>
                      {order.paymentMethod === 'CASH' ? 'При отриманні' : order.paymentMethod === 'APPLE_PAY' ? 'Apple Pay' : 'Картка'}
                      {order.paymentStatus === 'PAID' && <span className="badge badge-active" style={{ marginLeft: 6 }}>Оплачено</span>}
                    </td>
                    <td className="mono">{formatPrice(order.total)}</td>
                    <td><span className={`badge badge-${order.status.toLowerCase()}`}>{ORDER_STATUS_LABELS[order.status]}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {next && (
                          <button
                            className="btn btn-primary btn-sm"
                            disabled={updatingId === order.id}
                            onClick={() => handleAdvance(order)}
                          >
                            → {ORDER_STATUS_LABELS[next]}
                          </button>
                        )}
                        {!isFinal && (
                          <button
                            className="btn btn-danger btn-sm"
                            disabled={updatingId === order.id}
                            onClick={() => handleCancel(order)}
                          >
                            Скасувати
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {ToastView}
    </div>
  );
}
