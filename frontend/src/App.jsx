import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';

import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Tasks from './pages/Tasks';
import Habits from './pages/Habits';
import Goals from './pages/Goals';
import Expenses from './pages/Expenses';
import Notes from './pages/Notes';
import Profile from './pages/Profile';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';
import Landing from './pages/Landing';
import About from './pages/About';
import SpeedDial from './components/ui/SpeedDial';
import SplashScreen from './components/ui/SplashScreen';
import Health from './pages/Health';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user ? children : <Navigate to="/login" />;
};

const RootRoute = () => {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user ? <Navigate to="/dashboard" /> : <Landing />;
};

function App() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showSplash, setShowSplash] = useState(() => !sessionStorage.getItem('splashShown'));

    useEffect(() => {
        if (!showSplash) return;
        sessionStorage.setItem('splashShown', '1');
    }, [showSplash]);

    return (
        <AuthProvider>
            <NotificationProvider>
                <ThemeProvider>
                    {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
                    <Router>
                        <Toaster position="top-right" />
                        <Routes>
                            {/* Public Routes */}
                            <Route path="/" element={<RootRoute />} />
                            <Route path="/landing" element={<Landing />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/forgot-password" element={<ForgotPassword />} />
                            <Route path="/reset-password/:token" element={<ResetPassword />} />
                            
                            {/* Protected App Routes */}
                            <Route path="/dashboard/*" element={
                                <PrivateRoute>
                                    <div className="app-container">
                                        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
                                        <div className={`mobile-overlay ${isSidebarOpen ? 'active' : ''}`} onClick={() => setIsSidebarOpen(false)}></div>
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>
                                            <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
                                            <main className="main-content page-container">
                                                <Routes>
                                                    <Route path="/" element={<Dashboard />} />
                                                    <Route path="/tasks" element={<Tasks />} />
                                                    <Route path="/habits" element={<Habits />} />
                                                    <Route path="/goals" element={<Goals />} />
                                                    <Route path="/expenses" element={<Expenses />} />
                                                    <Route path="/notes" element={<Notes />} />
                                                    <Route path="/health" element={<Health />} />
                                                    <Route path="/profile" element={<Profile />} />
                                                    <Route path="*" element={<NotFound />} />
                                                </Routes>
                                            </main>
                                        </div>
                                        <SpeedDial />
                                    </div>
                                </PrivateRoute>
                            } />

                            {/* Catch-all for non-dashboard paths */}
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                    </Router>
                </ThemeProvider>
            </NotificationProvider>
        </AuthProvider>
    );
}

export default App;
