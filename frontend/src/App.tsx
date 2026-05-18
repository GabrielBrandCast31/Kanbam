import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import Layout from "./components/Layout";
import { Loading } from "./components/ui";
import Briefings from "./pages/Briefings";
import BriefingDetail from "./pages/BriefingDetail";
import Clients from "./pages/Clients";
import Dashboard from "./pages/Dashboard";
import Kanban from "./pages/Kanban";
import Login from "./pages/Login";
import Reports from "./pages/Reports";
import Team from "./pages/Team";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <Loading label="Carregando o fluxo da Brandcast..." />;
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/kanban" element={<Kanban />} />
        <Route path="/briefings" element={<Briefings />} />
        <Route path="/briefings/:id" element={<BriefingDetail />} />
        <Route path="/clientes" element={<Clients />} />
        <Route path="/equipe" element={<Team />} />
        <Route path="/relatorios" element={<Reports />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
