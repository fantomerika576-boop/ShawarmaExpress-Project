import { NavLink, Route, Routes, Navigate } from 'react-router-dom';
import OrdersPage from './pages/OrdersPage';
import MenuPage from './pages/MenuPage';
import PointsPage from './pages/PointsPage';

export default function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark">
            <svg viewBox="0 0 100 100" width="17" height="17">
              <path d="M50,16 C62,28 72,38 71,50 C70,64 61,75 49,75 C37,75 28,64 29,50 C30,38 40,28 50,16 Z" fill="#fff" />
            </svg>
          </div>
          <div className="sidebar-brand-name">Shawarma Express</div>
        </div>

        <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          📋 Замовлення
        </NavLink>
        <NavLink to="/menu" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          🧾 Меню
        </NavLink>
        <NavLink to="/points" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          🪐 Точки
        </NavLink>
      </aside>

      <main className="main">
        <Routes>
          <Route path="/" element={<Navigate to="/orders" replace />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/points" element={<PointsPage />} />
        </Routes>
      </main>
    </div>
  );
}
