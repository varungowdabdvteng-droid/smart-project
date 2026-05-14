import { useNotifications } from '../../context/NotificationContext';
import { format } from 'date-fns';
import { Check, X } from 'lucide-react';

const NotificationDropdown = ({ isOpen, onClose }) => {
    const { notifications, markAsRead } = useNotifications();

    if (!isOpen) return null;

    return (
        <>
            <div 
                style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 11 }} 
                onClick={onClose}
            ></div>
            <div className="glass" style={{ 
                position: 'absolute', 
                top: '60px', 
                right: '0', 
                width: '320px', 
                maxHeight: '400px', 
                overflowY: 'auto',
                zIndex: 12,
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                border: '1px solid var(--border)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1rem', margin: 0 }}>Notifications</h3>
                    <button className="btn btn-ghost" onClick={onClose} style={{ padding: '0.25rem' }}><X size={16} /></button>
                </div>

                {notifications.length === 0 ? (
                    <p className="text-muted" style={{ textAlign: 'center', padding: '1rem', fontSize: '0.875rem' }}>No notifications yet.</p>
                ) : (
                    notifications.map(note => (
                        <div 
                            key={note.id} 
                            onClick={() => {
                                if (!note.is_read) markAsRead(note.id);
                            }}
                            style={{ 
                                padding: '0.75rem', 
                                background: note.is_read ? 'transparent' : 'rgba(255,255,255,0.03)', 
                                borderRadius: '8px',
                                border: '1px solid',
                                borderColor: note.is_read ? 'transparent' : 'var(--border)',
                                cursor: 'pointer',
                                transition: 'var(--transition)',
                                position: 'relative'
                            }}
                        >
                            <p style={{ fontSize: '0.875rem', marginBottom: '0.25rem', color: note.is_read ? 'var(--text-muted)' : 'var(--text)' }}>{note.message}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                    {format(new Date(note.created_at), 'MMM d, h:mm a')}
                                </span>
                                {!note.is_read && <Check size={14} color="var(--primary)" />}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </>
    );
};

export default NotificationDropdown;
