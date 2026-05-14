import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { User, Lock } from 'lucide-react';
import './Auth.css';
import Logo from '../components/common/Logo';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await login(email, password);
            toast.success('Welcome back!');
            navigate('/');
        } catch (error) {
            if (error.response?.status >= 500) {
                toast.error('Server error: Could not connect to the database. Please ensure MySQL is running.');
            } else {
                toast.error(error.response?.data?.message || 'Invalid credentials.');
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
                        <button className="toggle-btn active">Login</button>
                        <Link to="/register" style={{ textDecoration: 'none' }}>
                            <button className="toggle-btn">Sign up</button>
                        </Link>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="auth-input-wrapper">
                            <User className="auth-input-icon" size={20} />
                            <input 
                                type="email" 
                                className="auth-input"
                                placeholder="Email or phone number"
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

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Link to="/forgot-password" style={{ color: '#666', textDecoration: 'none', fontSize: '0.9rem' }}>Forgot your password?</Link>
                            <button 
                                type="submit" 
                                className="auth-submit-btn"
                                disabled={isLoading}
                            >
                                {isLoading ? '...' : 'Login'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="auth-graphic">
                <img src="/login_bg.png" alt="Illustration" style={{ width: '80%', animation: 'float 6s ease-in-out infinite' }} />
            </div>
        </div>
    );
};

export default Login;
