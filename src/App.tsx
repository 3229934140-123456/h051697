import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import Login from "@/pages/Login";
import AppLayout from "@/components/layout/AppLayout";

import LandlordDashboard from "@/pages/landlord/Dashboard";
import LandlordProperties from "@/pages/landlord/Properties";
import LandlordMetering from "@/pages/landlord/Metering";
import LandlordBills from "@/pages/landlord/Bills";
import LandlordDeposits from "@/pages/landlord/Deposits";
import LandlordRepairs from "@/pages/landlord/Repairs";
import LandlordReminders from "@/pages/landlord/Reminders";

import TenantDashboard from "@/pages/tenant/Dashboard";
import TenantBills from "@/pages/tenant/Bills";
import TenantBillDetail from "@/pages/tenant/BillDetail";
import TenantRepairs from "@/pages/tenant/Repairs";
import TenantReminders from "@/pages/tenant/Reminders";

import { useBusinessStore } from "@/store/businessStore";
import { useAuthStore } from "@/store/authStore";

function AppRoutes() {
  const initSeed = useBusinessStore((s) => s.initSeedIfNeeded);
  const checkOverdue = useBusinessStore((s) => s.checkAndUpdateOverdueBills);
  const { isLoggedIn, role } = useAuthStore();

  useEffect(() => {
    initSeed();
    checkOverdue();
    const timer = setInterval(checkOverdue, 60000);
    return () => clearInterval(timer);
  }, [initSeed, checkOverdue]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={
        isLoggedIn ? (
          role === 'landlord' ? <Navigate to="/landlord/dashboard" replace /> : <Navigate to="/tenant/dashboard" replace />
        ) : <Navigate to="/login" replace />
      } />

      <Route path="/landlord" element={<AppLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<LandlordDashboard />} />
        <Route path="properties" element={<LandlordProperties />} />
        <Route path="metering" element={<LandlordMetering />} />
        <Route path="bills" element={<LandlordBills />} />
        <Route path="deposits" element={<LandlordDeposits />} />
        <Route path="repairs" element={<LandlordRepairs />} />
        <Route path="reminders" element={<LandlordReminders />} />
      </Route>

      <Route path="/tenant" element={<AppLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<TenantDashboard />} />
        <Route path="bills" element={<TenantBills />} />
        <Route path="bill/:id" element={<TenantBillDetail />} />
        <Route path="repairs" element={<TenantRepairs />} />
        <Route path="reminders" element={<TenantReminders />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

