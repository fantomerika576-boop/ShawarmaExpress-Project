import { useState } from 'react';
import { Category, MenuItem, SizeOption, Addon } from '../api/types';

interface Props {
  categories: Category[];
  initial?: MenuItem;
  onClose: () => void;
  onSave: (data: {
    categoryId: string;
    name: string;
    description: string;
    sizes: SizeOption[];
    addons: Addon[];
  }) => Promise<void>;
}

export default function MenuItemForm({ categories, initial, onClose, onSave }: Props) {
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [sizes, setSizes] = useState<SizeOption[]>(
    initial?.sizes.length ? initial.sizes : [{ label: 'Стандарт', sublabel: '', price: 0 }],
  );
  const [addons, setAddons] = useState<Addon[]>(initial?.addons ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateSize(idx: number, patch: Partial<SizeOption>) {
    setSizes((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  }
  function updateAddon(idx: number, patch: Partial<Addon>) {
    setAddons((prev) => prev.map((a, i) => (i === idx ? { ...a, ...patch } : a)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Вкажіть назву позиції');
    if (sizes.length === 0) return setError('Додайте хоча б один розмір/варіант');
    if (sizes.some((s) => !s.label.trim() || s.price <= 0)) {
      return setError('У кожного розміру має бути назва і ціна більше 0');
    }

    setSaving(true);
    try {
      await onSave({
        categoryId,
        name: name.trim(),
        description: description.trim(),
        sizes: sizes.map((s) => ({ label: s.label.trim(), sublabel: s.sublabel?.trim() || undefined, price: s.price })),
        addons: addons.filter((a) => a.name.trim()).map((a) => ({ name: a.name.trim(), price: a.price })),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не вдалося зберегти позицію');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>{initial ? 'Редагувати позицію' : 'Нова позиція меню'}</h2>
        <form onSubmit={handleSubmit}>
          {error && <div className="error-banner">{error}</div>}

          <div className="field">
            <label>Категорія</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Назва</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Шаурма Класична" required />
          </div>

          <div className="field">
            <label>Опис</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Курка, овочі, соус на вибір" />
          </div>

          <div className="field">
            <label>Розміри / варіанти та ціна</label>
            {sizes.map((s, idx) => (
              <div className="subform-row" key={idx}>
                <input placeholder="Назва (S / M / Стандарт)" value={s.label} onChange={(e) => updateSize(idx, { label: e.target.value })} />
                <input placeholder="Підпис (25 см)" value={s.sublabel ?? ''} onChange={(e) => updateSize(idx, { sublabel: e.target.value })} />
                <input
                  type="number"
                  placeholder="Ціна, ₴"
                  value={s.price || ''}
                  onChange={(e) => updateSize(idx, { price: Number(e.target.value) })}
                  style={{ maxWidth: 100 }}
                />
                {sizes.length > 1 && (
                  <button type="button" className="subform-remove" onClick={() => setSizes((prev) => prev.filter((_, i) => i !== idx))}>×</button>
                )}
              </div>
            ))}
            <button type="button" className="subform-add" onClick={() => setSizes((prev) => [...prev, { label: '', sublabel: '', price: 0 }])}>
              + Додати розмір
            </button>
          </div>

          <div className="field">
            <label>Добавки (опційно)</label>
            {addons.map((a, idx) => (
              <div className="subform-row" key={idx}>
                <input placeholder="Назва добавки" value={a.name} onChange={(e) => updateAddon(idx, { name: e.target.value })} />
                <input
                  type="number"
                  placeholder="Ціна, ₴"
                  value={a.price || ''}
                  onChange={(e) => updateAddon(idx, { price: Number(e.target.value) })}
                  style={{ maxWidth: 100 }}
                />
                <button type="button" className="subform-remove" onClick={() => setAddons((prev) => prev.filter((_, i) => i !== idx))}>×</button>
              </div>
            ))}
            <button type="button" className="subform-add" onClick={() => setAddons((prev) => [...prev, { name: '', price: 0 }])}>
              + Додати добавку
            </button>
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
