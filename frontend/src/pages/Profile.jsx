import { useState, useRef } from 'react';
import { 
    User, 
    Shield, 
    Moon, 
    Sun, 
    Save, 
    Camera,
    Download
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-hot-toast';
import API from '../services/api';

const Profile = () => {
    const { user, setUser } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const isDarkMode = theme === 'dark';
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);
    const [formData, setFormData] = useState({
        username: user?.username || '',
        email: user?.email || '',
        monthly_budget: user?.monthly_budget || 2000,
        currentPassword: '',
        newPassword: ''
    });

    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);

        setLoading(true);
        try {
            const { data } = await API.post('/auth/avatar', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUser({ ...user, avatar: data.avatar });
            localStorage.setItem('user', JSON.stringify({ ...user, avatar: data.avatar }));
            toast.success('Avatar updated successfully');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to upload avatar');
        } finally {
            setLoading(false);
        }
    };

    const handleExportData = async () => {
        try {
            const { data } = await API.get('/auth/export');
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `slms-data-export-${new Date().toISOString().split('T')[0]}.json`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success('Data exported successfully');
        } catch {
            toast.error('Failed to export data');
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await API.put('/auth/profile', {
                username: formData.username,
                email: formData.email,
                monthly_budget: formData.monthly_budget
            });
            setUser({ ...user, ...data });
            localStorage.setItem('user', JSON.stringify({ ...user, ...data }));
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (!formData.currentPassword || !formData.newPassword) {
            return toast.error('Please fill both password fields');
        }
        setLoading(true);
        try {
            await API.put('/auth/password', {
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword
            });
            toast.success('Password updated successfully');
            setFormData({ ...formData, currentPassword: '', newPassword: '' });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Account Settings</h1>
                <p className="text-muted">Manage your profile information and preferences.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass" style={{ padding: '2rem', textAlign: 'center' }}>
                        <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 1.5rem', borderRadius: '50%', background: 'linear-gradient(45deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                            {user?.avatar ? (
                                <img 
                                    src={user.avatar} 
                                    alt="Avatar" 
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                />
                            ) : (
                                <User size={60} color="white" />
                            )}
                            <button 
                                onClick={() => fileInputRef.current.click()}
                                disabled={loading}
                                style={{ position: 'absolute', bottom: '5px', right: '5px', width: '32px', height: '32px', borderRadius: '50%', background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                            >
                                <Camera size={16} />
                            </button>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleAvatarUpload} 
                                style={{ display: 'none' }} 
                                accept="image/*"
                            />
                        </div>
                        <h3 style={{ margin: 0 }}>{user?.username}</h3>
                        <p className="text-muted" style={{ fontSize: '0.875rem' }}>{user?.email}</p>
                    </div>

                    <div className="glass" style={{ padding: '1.5rem' }}>
                        <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Shield size={18} /> Preferences</h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.9rem' }}>Dark Mode</span>
                            <button 
                                onClick={toggleTheme}
                                style={{ 
                                    width: '50px', 
                                    height: '26px', 
                                    borderRadius: '13px', 
                                    background: isDarkMode ? 'var(--primary)' : 'var(--text-muted)', 
                                    position: 'relative', 
                                    border: 'none', 
                                    cursor: 'pointer',
                                    transition: 'var(--transition)'
                                }}
                            >
                                <div style={{ 
                                    position: 'absolute', 
                                    top: '3px', 
                                    left: isDarkMode ? '27px' : '3px', 
                                    width: '20px', 
                                    height: '20px', 
                                    borderRadius: '50%', 
                                    background: 'white', 
                                    transition: 'var(--transition)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    {isDarkMode ? <Moon size={12} color="var(--primary)" /> : <Sun size={12} color="var(--text-muted)" />}
                                </div>
                            </button>
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '1.5rem', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                        <h4 style={{ marginBottom: '1rem', color: '#10b981' }}>System Info</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span className="text-muted">Database</span>
                                <span>MySQL 8.0</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span className="text-muted">Server</span>
                                <span>Node.js v18</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span className="text-muted">Environment</span>
                                <span style={{ color: '#10b981' }}>Development</span>
                            </div>
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '1.5rem' }}>
                        <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Download size={18} /> Data & Privacy</h4>
                        <p className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>Download a copy of your data (tasks, habits, etc.) as a JSON file.</p>
                        <button 
                            className="btn btn-secondary" 
                            onClick={handleExportData}
                            style={{ width: '100%', padding: '0.6rem', fontSize: '0.875rem' }}
                        >
                            Export My Data
                        </button>
                    </div>
                </div>

                <div className="glass" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Personal Information</h3>
                    <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Username</label>
                                <input 
                                    type="text" 
                                    value={formData.username}
                                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Email Address</label>
                                <input 
                                    type="email" 
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                />
                            </div>
                        </div>
                        <div style={{ width: '50%' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Monthly Budget (₹)</label>
                            <input 
                                type="number" 
                                value={formData.monthly_budget}
                                onChange={(e) => setFormData({...formData, monthly_budget: e.target.value})}
                                placeholder="2000.00"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: 'fit-content', padding: '0.75rem 2rem' }}>
                            <Save size={18} /> {loading ? 'Saving...' : 'Update Profile'}
                        </button>
                    </form>

                    <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '2rem 0' }} />
                    
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Change Password</h3>
                    <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Current Password</label>
                            <input 
                                type="password" 
                                value={formData.currentPassword}
                                onChange={(e) => setFormData({...formData, currentPassword: e.target.value})}
                                placeholder="••••••••"
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>New Password</label>
                            <input 
                                type="password" 
                                value={formData.newPassword}
                                onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
                                placeholder="••••••••"
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: 'fit-content', padding: '0.75rem 2rem', background: 'var(--secondary)' }}>
                            <Shield size={18} /> {loading ? 'Updating...' : 'Change Password'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;
