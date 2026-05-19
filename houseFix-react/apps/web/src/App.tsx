import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './features/auth/LoginPage';
import TwoFactorPage from './features/auth/TwoFactorPage';
import ForgotPasswordPage from './features/auth/ForgotPasswordPage';
import ResetPasswordPage from './features/auth/ResetPasswordPage';
import DashboardPage from './features/dashboard/DashboardPage';
import POSPage from './features/pos/POSPage';
import ProfilePage from './features/profile/ProfilePage';
import InventoryListPage from './features/inventory/InventoryListPage';
import InventoryFormPage from './features/inventory/InventoryFormPage';
import KanbanPage from './features/services/KanbanPage';
import ServiceCreatePage from './features/services/ServiceCreatePage';
import ServiceDetailPage from './features/services/ServiceDetailPage';
import AttendancePage from './features/attendance/AttendancePage';
import CashCutsListPage from './features/cash-cuts/CashCutsListPage';
import CashCutCreatePage from './features/cash-cuts/CashCutCreatePage';
import EmployeeCreatePage from './features/employees/EmployeeCreatePage';
import AiPage from './features/ai/AiPage';
import AppShell from './components/AppShell';
import RequireAuth from './components/RequireAuth';

function Protected({ role, Page }: { role?: 'manager' | 'employee'; Page: React.ComponentType }) {
  return (
    <RequireAuth role={role}>
      <AppShell><Page /></AppShell>
    </RequireAuth>
  );
}

function Placeholder({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
      <p className="text-slate-600 mt-2">{subtitle}</p>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify" element={<TwoFactorPage />} />
      <Route path="/forgot" element={<ForgotPasswordPage />} />
      <Route path="/reset" element={<ResetPasswordPage />} />

      <Route path="/dashboard" element={<Protected role="manager" Page={DashboardPage} />} />
      <Route path="/pos" element={<Protected Page={POSPage} />} />
      <Route path="/inventory" element={<Protected Page={InventoryListPage} />} />
      <Route path="/inventory/new" element={<Protected Page={InventoryFormPage} />} />
      <Route path="/inventory/:id/edit" element={<Protected Page={InventoryFormPage} />} />
      <Route path="/services" element={<Protected role="manager" Page={KanbanPage} />} />
      <Route path="/services/new" element={<Protected role="manager" Page={ServiceCreatePage} />} />
      <Route path="/services/:id" element={<Protected role="manager" Page={ServiceDetailPage} />} />
      <Route path="/attendance" element={<Protected role="manager" Page={AttendancePage} />} />
      <Route path="/cash-cuts" element={<Protected role="manager" Page={CashCutsListPage} />} />
      <Route path="/cash-cuts/new" element={<Protected role="manager" Page={CashCutCreatePage} />} />
      <Route path="/employees/new" element={<Protected role="manager" Page={EmployeeCreatePage} />} />
      <Route path="/ai" element={<Protected Page={AiPage} />} />
      <Route path="/profile" element={<Protected Page={ProfilePage} />} />

      <Route path="*" element={<div className="p-8">404</div>} />
    </Routes>
  );
}
