import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="app">
      <nav className="topnav">
        <div className="brand">📊 AdLedger <span>Campaign</span></div>
        <div className="navlinks">
          <NavLink to="/accounts" className={({ isActive }) => isActive ? 'nav active' : 'nav'}>
            Accounts
          </NavLink>
          {user?.is_admin && (
            <NavLink to="/meta-campaigns" className={({ isActive }) => isActive ? 'nav active' : 'nav'}>
              Meta Campaigns
            </NavLink>
          )}
        </div>
        <div className="navuser">
          <span className="user-badge">👤 {user?.name}{user?.is_admin ? ' · ADMIN' : ''}</span>
          <button className="btn ghost" onClick={logout}>Log out</button>
        </div>
      </nav>
      <main className="content">{children}</main>
    </div>
  );
}
