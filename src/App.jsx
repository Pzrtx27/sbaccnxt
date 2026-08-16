import React, { Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { useTheme } from './contexts/ThemeContext';
import LoginPage from './pages/LoginPage';
import StudentHome from './pages/student/StudentHome';
import StudentTimetable from './pages/student/StudentTimetable';
import CoffeePage from './pages/student/CoffeePage';
import MyOrdersPage from './pages/student/MyOrdersPage';
import TeacherHome from './pages/teacher/TeacherHome';
import AcademicDashboard from './pages/academic/AcademicDashboard';
import BaristaDashboard from './pages/barista/BaristaDashboard';
import BottomNav from './components/layout/BottomNav';
import Header from './components/layout/Header';
import ChatbotFAB from './components/chatbot/ChatbotFAB';
import PageWrapper from './components/layout/PageWrapper';
import LoadingSpinner from './components/ui/LoadingSpinner';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("App ErrorBoundary caught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0b0f19] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-rose-500/10 text-rose-500 flex items-center justify-center text-3xl mx-auto border border-rose-500/20">
            ⚠️
          </div>
          <h2 className="text-lg font-extrabold text-white">เกิดข้อผิดพลาดชั่วคราวในการแสดงผล</h2>
          <p className="text-xs text-slate-300 max-w-xs leading-relaxed mx-auto">
            กำลังกู้คืนระบบกลับสู่ปกติ กรุณากดปุ่มด้านล่างเพื่อกลับสู่หน้าหลัก
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.href = '/';
            }}
            className="px-6 py-3 bg-sbac-blue hover:bg-sbac-navy text-white text-xs font-extrabold rounded-2xl shadow-lg shadow-sbac-blue/30 active:scale-95 transition-all"
          >
            กลับสู่หน้าหลัก
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (loading) {
    return (
      <div className={`h-screen w-screen flex items-center justify-center transition-colors duration-300 ${
        isDark ? 'bg-surface-dark' : 'bg-surface'
      }`}>
        <LoadingSpinner size="lg" text="กำลังตรวจสอบสิทธิ์..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to default home for their role
    return <Navigate to="/" replace />;
  }

  return children;
}

function MainLayout() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  
  if (!user) return <Navigate to="/login" replace />;

  // Barista gets full screen without header and bottom nav
  if (user.role === 'barista') {
    return (
      <div className={`min-h-screen pb-safe-bottom transition-colors duration-300 relative ${
        isDark ? 'bg-black text-white' : 'bg-surface text-ink'
      }`}>
        <div className="relative z-10 min-h-screen flex flex-col">
          <Routes>
            <Route path="/" element={<PageWrapper><BaristaDashboard /></PageWrapper>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    );
  }

  // Other roles get standard header and bottom nav
  return (
    <div className={`min-h-screen flex flex-col pb-24 transition-colors duration-300 relative ${
      isDark ? 'bg-black text-white' : 'bg-surface text-ink'
    }`}>
      <div className="relative z-10 flex-1 flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-6 max-w-md">
          <Routes>
            {/* Default route redirects based on role */}
            <Route path="/" element={
              user.role === 'student' ? <Navigate to="/home" replace /> :
              user.role === 'teacher' ? <Navigate to="/teacher" replace /> :
              user.role === 'academic' ? <Navigate to="/academic" replace /> :
              <Navigate to="/login" replace />
            } />

            {/* Student routes */}
            <Route path="/home" element={
              <ProtectedRoute allowedRoles={['student']}>
                <PageWrapper><StudentHome /></PageWrapper>
              </ProtectedRoute>
            } />
            <Route path="/timetable" element={
              <ProtectedRoute allowedRoles={['student', 'teacher', 'academic']}>
                <PageWrapper><StudentTimetable /></PageWrapper>
              </ProtectedRoute>
            } />
            <Route path="/coffee" element={
              <ProtectedRoute allowedRoles={['student', 'teacher']}>
                <PageWrapper><CoffeePage /></PageWrapper>
              </ProtectedRoute>
            } />
            <Route path="/orders" element={
              <ProtectedRoute allowedRoles={['student', 'teacher']}>
                <PageWrapper><MyOrdersPage /></PageWrapper>
              </ProtectedRoute>
            } />

            {/* Teacher routes */}
            <Route path="/teacher" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <PageWrapper><TeacherHome /></PageWrapper>
              </ProtectedRoute>
            } />

            {/* Academic routes */}
            <Route path="/academic" element={
              <ProtectedRoute allowedRoles={['academic']}>
                <PageWrapper><AcademicDashboard /></PageWrapper>
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        
        {/* Botton navigation based on role */}
        <BottomNav />
        
        {/* Chatbot FAB for students and teachers */}
        {(user.role === 'student' || user.role === 'teacher') && <ChatbotFAB />}
      </div>
    </div>
  );
}

export default function App() {
  const { loading } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (loading) {
    return (
      <div className={`h-screen w-screen flex items-center justify-center transition-colors duration-300 ${
        isDark ? 'bg-surface-dark' : 'bg-surface'
      }`}>
        <LoadingSpinner size="lg" text="กำลังโหลด..." />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/*" element={<MainLayout />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}
