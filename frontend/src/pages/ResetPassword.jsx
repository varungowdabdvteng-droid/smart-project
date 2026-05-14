import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Lock, CheckCircle2, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import API from '../services/api';
import './Auth.css';
import Logo from '../components/common/Logo';

const ResetPassword = () => {
    const { token } = useParams();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            return toast.error('Passwords do not match');
        }

        setLoading(true);
        try {
            await API.post(`/auth/reset-password/${token}`, { password });
            toast.success('Password reset successfully');
            setSuccess(true);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <nav className="auth-nav">
                <Logo />
                
                <div className="nav-links">
                    <Link to="/" className="nav-link">Home</Link>
                    <Link to="/landing" className="nav-link">Products</Link>
                    <Link to="/about" className="nav-link">About</Link>
                </div>

                <Link to="/register" style={{ textDecoration: 'none' }}>
                    <button className="auth-submit-btn" style={{ marginTop: 0, padding: '0.6rem 2rem', fontSize: '0.9rem' }}>
                        Get Started
                    </button>
                </Link>
            </nav>

            <div className="auth-container">
                <div className="auth-form-box" style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
                        <div style={{ width: '56px', height: '56px', border: '2px solid #26a69a', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ width: '24px', height: '24px', background: '#26a69a', borderRadius: '2px' }}></div>
                        </div>
                    </div>

                    {!success ? (
                        <>
                            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', fontWeight: 700, color: '#333' }}>New Password</h1>
                            <p style={{ color: '#666', marginBottom: '2.5rem', fontSize: '0.9rem' }}>Create a secure password for your account.</p>

                            <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
                                <div className="auth-input-wrapper">
                                    <Lock className="auth-input-icon" size={20} />
                                    <input 
                                        type="password" 
                                        className="auth-input"
                                        placeholder="New Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        minLength={6}
                                    />
                                </div>

                                <div className="auth-input-wrapper">
                                    <Lock className="auth-input-icon" size={20} />
                                    <input 
                                        type="password" 
                                        className="auth-input"
                                        placeholder="Confirm New Password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        minLength={6}
                                    />
                                </div>

                                <button type="submit" className="auth-submit-btn" disabled={loading} style={{ width: '100%' }}>
                                    {loading ? 'Updating...' : 'Reset Password'}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div>
                            <div style={{ width: '64px', height: '64px', background: 'rgba(38, 166, 154, 0.1)', color: '#26a69a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                <CheckCircle2 size={32} />
                            </div>
                            <h2 style={{ marginBottom: '1rem', fontWeight: 700 }}>Success!</h2>
                            <p style={{ color: '#666', marginBottom: '2rem' }}>Your password has been reset. You can now log in.</p>
                            <Link to="/login" className="auth-submit-btn" style={{ display: 'block', textDecoration: 'none' }}>
                                Back to Login
                            </Link>
                        </div>
                    )}

                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
                        <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }}>
                            <ArrowLeft size={16} /> Cancel
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
