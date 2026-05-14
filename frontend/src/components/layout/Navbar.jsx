import { Bell, Search, User as UserIcon, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import NotificationDropdown from '../ui/NotificationDropdown';
import GlobalSearch from '../ui/GlobalSearch';
import { useState, useEffect } from 'react';

const Navbar = ({ onMenuClick }) => {
    const { user } = useAuth();
    const { unreadCount } = useNotifications();
    const [showNotifications, setShowNotifications] = useState(false);
    const [showSearch, setShowSearch] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setShowSearch(true);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <header style={{ 
            height: '70px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            padding: '0 2rem',
            borderBottom: '1px solid var(--border)',
            position: 'sticky',
            top: 0,
            background: 'var(--glass)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            zIndex: 10
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button 
                    className="btn btn-ghost mobile-only" 
                    onClick={onMenuClick}
                    style={{ padding: '0.5rem', display: 'none' }}
                >
                    <Menu size={24} />
                </button>
                <div 
                    className="desktop-search" 
                    onClick={() => setShowSearch(true)}
                    style={{ position: 'relative', width: '300px', cursor: 'text' }}
                >
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <div style={{ 
                        padding: '0.6rem 0.6rem 0.6rem 40px', 
                        background: 'var(--surface-hover)', 
                        borderRadius: '8px',
                        color: 'var(--text-muted)',
                        fontSize: '0.9rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <span>Search anything...</span>
                        <span style={{ fontSize: '0.7rem', background: 'var(--surface)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border)' }}>Ctrl K</span>
                    </div>
                </div>
            </div>

            <GlobalSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', position: 'relative' }}>
                <button 
                    className="btn btn-ghost" 
                    style={{ padding: '0.5rem', position: 'relative' }}
                    onClick={() => setShowNotifications(!showNotifications)}
                >
                    <Bell size={22} color="var(--text-muted)" />
                    {unreadCount > 0 && (
                        <span style={{ 
                            position: 'absolute', 
                            top: '8px', 
                            right: '8px', 
                            width: '8px', 
                            height: '8px', 
                            background: 'var(--secondary)', 
                            borderRadius: '50%',
                            border: '2px solid var(--background)'
                        }}></span>
                    )}
                </button>

                <NotificationDropdown 
                    isOpen={showNotifications} 
                    onClose={() => setShowNotifications(false)} 
                />

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 1rem', borderRadius: '12px', background: 'var(--surface-hover)' }}>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0 }}>{user?.username || 'User'}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Premium Member</p>
                    </div>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(45deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        {user?.avatar ? (
                            <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <UserIcon size={20} color="white" />
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
