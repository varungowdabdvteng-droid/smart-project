import { NavLink } from 'react-router-dom';
import { 
    LayoutDashboard, 
    CheckSquare, 
    Zap, 
    Target, 
    Wallet, 
    Notebook, 
    User, 
    LogOut,
    X,
    Heart
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
    const { logout } = useAuth();

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: CheckSquare, label: 'Tasks', path: '/dashboard/tasks' },
        { icon: Zap, label: 'Habits', path: '/dashboard/habits' },
        { icon: Target, label: 'Goals', path: '/dashboard/goals' },
        { icon: Wallet, label: 'Expenses', path: '/dashboard/expenses' },
        { icon: Notebook, label: 'Notes', path: '/dashboard/notes' },
        { icon: Heart, label: 'Health', path: '/dashboard/health' },
    ];

    return (
        <aside className={`glass sidebar ${isOpen ? 'sidebar-open' : 'sidebar-collapsed'}`} style={{ width: '260px', height: '100vh', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, transition: 'transform 0.3s ease' }}>
            <div style={{ marginBottom: '3rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                        <Zap size={24} color="white" />
                    </div>
                    <h2 style={{ fontSize: '1.25rem', margin: 0, background: 'linear-gradient(to right, #8b5cf6, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>SmartLife</h2>
                </div>
                <button className="btn btn-ghost mobile-only" onClick={onClose} style={{ padding: '0.5rem' }}>
                    <X size={20} />
                </button>
            </div>

            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {menuItems.map((item) => (
                    <NavLink 
                        key={item.path} 
                        to={item.path} 
                        className={({ isActive }) => `btn btn-ghost ${isActive ? 'active-link' : ''}`}
                        style={({ isActive }) => ({
                            justifyContent: 'flex-start',
                            background: isActive ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                            color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                            padding: '0.75rem 1rem'
                        })}
                    >
                        <item.icon size={20} />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div style={{ marginTop: 'auto', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
                <NavLink to="/dashboard/profile" className="btn btn-ghost" style={{ justifyContent: 'flex-start', width: '100%', color: 'var(--text-muted)' }}>
                    <User size={20} />
                    <span>Profile</span>
                </NavLink>
                <button 
                    onClick={() => window.confirm('Are you sure you want to log out?') && logout()} 
                    className="btn btn-ghost" 
                    style={{ justifyContent: 'flex-start', width: '100%', color: '#ef4444' }}
                >
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
