import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Plus, 
    CheckSquare, 
    Wallet, 
    Notebook, 
    Zap,
    X
} from 'lucide-react';

const SpeedDial = () => {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    const actions = [
        { icon: CheckSquare, label: 'Add Task', path: '/dashboard/tasks', color: '#8b5cf6' },
        { icon: Wallet, label: 'Add Expense', path: '/dashboard/expenses', color: '#f59e0b' },
        { icon: Notebook, label: 'New Note', path: '/dashboard/notes', color: '#ec4899' },
        { icon: Zap, label: 'New Habit', path: '/dashboard/habits', color: '#10b981' },
    ];

    return (
        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1rem' }}>
            {isOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '0.5rem', animation: 'slideUp 0.3s ease-out' }}>
                    {actions.map((action, i) => (
                        <div 
                            key={i} 
                            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', transition: 'transform 0.2s' }}
                            onClick={() => {
                                navigate(action.path);
                                setIsOpen(false);
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        >
                            <span style={{ background: 'var(--surface)', padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 600, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', border: '1px solid var(--border)' }}>
                                {action.label}
                            </span>
                            <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: action.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                                <action.icon size={20} />
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            <button 
                onClick={() => setIsOpen(!isOpen)}
                style={{ 
                    width: '60px', 
                    height: '60px', 
                    borderRadius: '50%', 
                    background: 'var(--primary)', 
                    color: 'white', 
                    border: 'none', 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    boxShadow: '0 8px 24px rgba(139, 92, 246, 0.4)',
                    transition: 'transform 0.3s ease',
                    transform: isOpen ? 'rotate(45deg)' : 'rotate(0)'
                }}
            >
                {isOpen ? <X size={28} /> : <Plus size={28} />}
            </button>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default SpeedDial;
