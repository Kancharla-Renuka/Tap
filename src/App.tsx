import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

// Pages
import Index from "./pages/Index";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import EmployeeDashboard from "./pages/employee/Dashboard";
import MarkAttendance from "./pages/employee/MarkAttendance";
import AttendanceHistory from "./pages/employee/AttendanceHistory";
import Profile from "./pages/employee/Profile";
import ManagerDashboard from "./pages/manager/Dashboard";
import AllAttendance from "./pages/manager/AllAttendance";
import TeamCalendar from "./pages/manager/TeamCalendar";
import Reports from "./pages/manager/Reports";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to={user?.role === 'manager' ? '/manager/dashboard' : '/dashboard'} /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={user?.role === 'manager' ? '/manager/dashboard' : '/dashboard'} /> : <Register />} />
      
      {/* Employee Routes */}
      <Route path="/dashboard" element={<EmployeeDashboard />} />
      <Route path="/attendance" element={<MarkAttendance />} />
      <Route path="/history" element={<AttendanceHistory />} />
      <Route path="/profile" element={<Profile />} />
      
      {/* Manager Routes */}
      <Route path="/manager/dashboard" element={<ManagerDashboard />} />
      <Route path="/manager/attendance" element={<AllAttendance />} />
      <Route path="/manager/calendar" element={<TeamCalendar />} />
      <Route path="/manager/reports" element={<Reports />} />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
