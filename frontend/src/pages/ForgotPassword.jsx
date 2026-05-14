import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import API from '../services/api';
import './Auth.css';
import Logo from '../components/common/Logo';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [resetUrl, setResetUrl] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await API.post('/auth/forgot-password', { email });
            setResetUrl(data.resetUrl);
            setSubmitted(true);
            toast.success('Reset link generated');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send reset link');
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

                    {!submitted ? (
                        <>
                            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', fontWeight: 700, color: '#333' }}>Forgot password?</h1>
                            <p style={{ color: '#666', marginBottom: '2.5rem', fontSize: '0.9rem' }}>No worries, we'll send you reset instructions.</p>

                            <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
                                <div className="auth-input-wrapper">
                                    <Mail className="auth-input-icon" size={20} />
                                    <input 
                                        type="email" 
                                        value={email} 
                                        onChange={(e) => setEmail(e.target.value)} 
                                        placeholder="Enter your email" 
                                        className="auth-input"
                                        required 
                                    />
                                </div>
                                <button type="submit" className="auth-submit-btn" disabled={loading} style={{ width: '100%' }}>
                                    {loading ? 'Sending...' : 'Reset Password'}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div>
                            <div style={{ width: '64px', height: '64px', background: 'rgba(38, 166, 154, 0.1)', color: '#26a69a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                <Mail size={32} />
                            </div>
                            <h2 style={{ marginBottom: '1rem', fontWeight: 700 }}>Check your email</h2>
                            <p style={{ color: '#666', marginBottom: '1.5rem' }}>We've sent reset instructions to <strong>{email}</strong>.</p>
                            
                            <div style={{ padding: '1rem', marginBottom: '2rem', background: '#f1f5f9', borderRadius: '12px', border: '1px dashed #26a69a' }}>
                                <p style={{ fontSize: '0.8rem', margin: '0 0 0.5rem', color: '#26a69a', fontWeight: 600 }}>Simulated Link:</p>
                                <a href={resetUrl} style={{ wordBreak: 'break-all', fontSize: '0.75rem', color: '#334155', textDecoration: 'none' }}>{resetUrl}</a>
                            </div>

                            <button onClick={() => setSubmitted(false)} style={{ background: 'none', border: 'none', color: '#26a69a', fontWeight: 600, cursor: 'pointer' }}>Didn't receive? Try again</button>
                        </div>
                    )}

                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
                        <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }}>
                            <ArrowLeft size={16} /> Back to login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
