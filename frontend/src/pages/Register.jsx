import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { User, Mail, Lock } from 'lucide-react';
import './Auth.css';
import Logo from '../components/common/Logo';

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        if (password.length < 6) {
            setIsLoading(false);
            return toast.error('Password must be at least 6 characters long');
        }
        if (password !== confirmPassword) {
            setIsLoading(false);
            return toast.error('Passwords do not match');
        }

        try {
            await register(username, email, password);
            toast.success('Welcome!');
            navigate('/');
        } catch (error) {
            if (error.response?.status >= 500) {
                toast.error('Server error: Could not connect to the database. Please ensure MySQL is running.');
            } else {
                toast.error(error.response?.data?.message || 'Failed to register');
            }
        } finally {
            setIsLoading(false);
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
                <div className="auth-form-box">
                    <div className="form-toggle">
                        <Link to="/login" style={{ textDecoration: 'none' }}>
                            <button className="toggle-btn">Login</button>
                        </Link>
                        <button className="toggle-btn active">Sign up</button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="auth-input-wrapper">
                            <User className="auth-input-icon" size={20} />
                            <input 
                                type="text" 
                                className="auth-input"
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-input-wrapper">
                            <Mail className="auth-input-icon" size={20} />
                            <input 
                                type="email" 
                                className="auth-input"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-input-wrapper">
                            <Lock className="auth-input-icon" size={20} />
                            <input 
                                type="password" 
                                className="auth-input"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-input-wrapper">
                            <Lock className="auth-input-icon" size={20} />
                            <input 
                                type="password" 
                                className="auth-input"
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="auth-submit-btn"
                            disabled={isLoading}
                            style={{ width: '100%' }}
                        >
                            {isLoading ? 'Processing...' : 'Create Account'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', color: '#666', fontSize: '0.9rem', marginTop: '2rem' }}>
                        Already have an account? <Link to="/login" style={{ color: '#26a69a', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
                    </p>
                </div>
            </div>

            <div className="auth-graphic">
                <img src="/login_bg.png" alt="Illustration" style={{ width: '80%', animation: 'float 6s ease-in-out infinite' }} />
            </div>
        </div>
    );
};

export default Register;
