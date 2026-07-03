import { useState } from 'react';
import { Point } from '../api/types';

interface Props {
  initial?: Point;
  onClose: () => void;
  onSave: (data: Omit<Point, 'id' | 'isActive'>) => Promise<void>;
}

export default function PointForm({ initial, onClose, onSave }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [latitude, setLatitude] = useState(initial?.latitude ?? 50.4501);
  const [longitude, setLongitude] = useState(initial?.longitude ?? 30.5234);
  const [workingHoursFrom, setWorkingHoursFrom] = useState(initial?.workingHoursFrom ?? '10:00');
  const [workingHoursTo, setWorkingHoursTo] = useState(initial?.workingHoursTo ?? '22:00');
  const [deliveryRadiusKm, setDeliveryRadiusKm] = useState(initial?.deliveryRadiusKm ?? 6);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !address.trim()) return setError('Вкажіть назву та адресу точки');

    setSaving(true);
    try {
      await onSave({ name: name.trim(), address: address.trim(), latitude, longitude, workingHoursFrom, workingHoursTo, deliveryRadiusKm });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не вдалося зберегти точку');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>{initial ? 'Редагувати точку' : 'Нова точка'}</h2>
        <form onSubmit={handleSubmit}>
          {error && <div className="error-banner">{error}</div>}

          <div className="field">
            <label>Назва</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Точка на Хрещатику" required />
          </div>
          <div className="field">
            <label>Адреса</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="вул. Хрещатик, 22" required />
          </div>
          <div className="subform-row">
            <div className="field" style={{ flex: 1 }}>
              <label>Широта</label>
              <input type="number" step="0.0001" value={latitude} onChange={(e) => setLatitude(Number(e.target.value))} />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Довгота</label>
              <input type="number" step="0.0001" value={longitude} onChange={(e) => setLongitude(Number(e.target.value))} />
            </div>
          </div>
          <div className="subform-row">
            <div className="field" style={{ flex: 1 }}>
              <label>Працює з</label>
              <input value={workingHoursFrom} onChange={(e) => setWorkingHoursFrom(e.target.value)} placeholder="10:00" />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Працює до</label>
              <input value={workingHoursTo} onChange={(e) => setWorkingHoursTo(e.target.value)} placeholder="22:00" />
            </div>
          </div>
          <div className="field">
            <label>Радіус доставки, км</label>
            <input type="number" step="0.5" value={deliveryRadiusKm} onChange={(e) => setDeliveryRadiusKm(Number(e.target.value))} />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Скасувати</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Збереження…' : 'Зберегти'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
