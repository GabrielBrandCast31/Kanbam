import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Avatar } from "./ui";

interface NavItem {
  to: string;
  icon: string;
  label: string;
  end?: boolean;
  adminOnly?: boolean;
}

const NAV: NavItem[] = [
  { to: "/", icon: "◆", label: "Dashboard", end: true },
  { to: "/kanban", icon: "▦", label: "Kanban" },
  { to: "/briefings", icon: "✦", label: "Briefing Estratégico" },
  { to: "/clientes", icon: "❖", label: "Clientes" },
  { to: "/equipe", icon: "👥", label: "Equipe", adminOnly: true },
  { to: "/relatorios", icon: "▤", label: "Relatórios" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const items = NAV.filter((item) => !item.adminOnly || user?.is_admin);

  return (
    <div className="bc-shell">
      <aside className="bc-sidebar">
        <div className="bc-brand">
          <div className="bc-brand__logo">B</div>
          <div>
            <div className="bc-brand__name">Brandcast Flow</div>
            <div className="bc-brand__tag">Tarefas · Clientes · Execução</div>
          </div>
        </div>

        <nav className="bc-nav">
          <div className="bc-nav__label">Operação</div>
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `bc-nav__item ${isActive ? "active" : ""}`}
            >
              <span className="bc-nav__icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="bc-sidebar__foot">
          {user && (
            <>
              <div className="bc-userchip">
                <Avatar name={user.name} accent={user.accent} />
                <div>
                  <div className="bc-userchip__name">{user.name}</div>
                  <div className="bc-userchip__role">{user.role}</div>
                </div>
              </div>
              <button className="bc-logout" onClick={logout}>
                Sair do fluxo
              </button>
            </>
          )}
        </div>
      </aside>

      <main className="bc-main">
        <Outlet />
      </main>
    </div>
  );
}
