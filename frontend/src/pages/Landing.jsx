import { Link } from 'react-router-dom';
import { 
    Zap, 
    CheckSquare, 
    Target, 
    Wallet, 
    ChevronRight,
    ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/common/Logo';

const Landing = () => {
    const { user } = useAuth();

    const features = [
        { icon: CheckSquare, title: 'Task Mastery', desc: 'Organize your day with precision using our advanced task management system.', color: '#26a69a' },
        { icon: Zap, title: 'Habit Formation', desc: 'Build lasting routines with interactive tracking and visual consistency logs.', color: '#ec4899' },
        { icon: Target, title: 'Goal Vision', desc: 'Transform big dreams into actionable milestones and track your progress.', color: '#10b981' },
        { icon: Wallet, title: 'Finance Control', desc: 'Monitor your spending, manage categories, and visualize your financial health.', color: '#f59e0b' },
    ];

    return (
        <div style={{ minHeight: '100vh', background: '#ffffff', color: '#334155', overflowX: 'hidden', fontFamily: 'Inter, sans-serif' }}>
            {/* Navigation */}
            <nav style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1200px', margin: '0 auto' }}>
                <Logo />
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    {user ? (
                        <Link to="/dashboard" className="auth-submit-btn" style={{ textDecoration: 'none', padding: '0.6rem 1.5rem' }}>Dashboard</Link>
                    ) : (
                        <>
                            <Link to="/login" style={{ color: '#64748b', textDecoration: 'none', fontWeight: 600 }}>Login</Link>
                            <Link to="/register" className="auth-submit-btn" style={{ textDecoration: 'none', padding: '0.6rem 1.5rem' }}>Join Free</Link>
                        </>
                    )}
                </div>
            </nav>

            {/* Hero Section */}
            <header style={{ padding: '6rem 2rem', textAlign: 'center', maxWidth: '1000px', margin: '0 auto', position: 'relative' }}>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#e0f2f1', color: '#00695c', padding: '0.5rem 1.25rem', borderRadius: '100px', marginBottom: '2.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
                        <span style={{ background: '#26a69a', color: 'white', padding: '2px 8px', borderRadius: '10px', marginRight: '5px' }}>NEW</span>
                        Personal Finance v2.0 is live
                        <ChevronRight size={14} />
                    </div>
                    
                    <h1 style={{ fontSize: 'clamp(2.5rem, 8vw, 4.5rem)', lineHeight: 1.1, fontWeight: 900, marginBottom: '1.5rem', color: '#1e293b', letterSpacing: '-0.02em' }}>
                        The Intelligent Way to <br />
                        <span style={{ color: '#26a69a' }}>Manage Your Life.</span>
                    </h1>
                    
                    <p style={{ fontSize: '1.25rem', color: '#64748b', maxWidth: '700px', margin: '0 auto 3rem', lineHeight: 1.6 }}>
                        A beautiful, all-in-one workspace for your tasks, habits, goals, and finances. 
                        Designed for high-achievers who value time and clarity.
                    </p>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '4rem' }}>
                        <Link to="/register" className="auth-submit-btn" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', textDecoration: 'none' }}>
                            Get Started Now <ArrowRight size={20} />
                        </Link>
                    </div>

                    {/* CSS-based Mockup Preview */}
                    <div style={{ background: '#f1f5f9', padding: '1.5rem', borderRadius: '24px', maxWidth: '800px', margin: '0 auto', border: '1px solid #e2e8f0', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)' }}>
                        <div style={{ background: 'white', borderRadius: '16px', height: '400px', display: 'flex', overflow: 'hidden' }}>
                            <div style={{ width: '200px', background: '#f8fafc', borderRight: '1px solid #eee', padding: '2rem' }}>
                                {[1,2,3,4].map(i => <div key={i} style={{ height: '10px', background: '#e2e8f0', borderRadius: '5px', marginBottom: '1.5rem', width: i % 2 === 0 ? '70%' : '100%' }}></div>)}
                            </div>
                            <div style={{ flex: 1, padding: '2rem', textAlign: 'left' }}>
                                <div style={{ height: '30px', background: '#f1f5f9', borderRadius: '8px', marginBottom: '2rem', width: '40%' }}></div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    {[1,2,3,4].map(i => <div key={i} style={{ height: '120px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #f1f5f9' }}></div>)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Features Grid */}
            <section style={{ padding: '6rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem' }}>
                    {features.map((f, i) => (
                        <div key={i} style={{ padding: '2rem', borderRadius: '24px', background: '#ffffff', border: '1px solid #f1f5f9', transition: 'all 0.3s ease', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
                            <div style={{ width: '50px', height: '50px', background: `${f.color}15`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: f.color, marginBottom: '1.5rem' }}>
                                <f.icon size={28} />
                            </div>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: '#1e293b' }}>{f.title}</h3>
                            <p style={{ color: '#64748b', lineHeight: 1.6 }}>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Footer */}
            <footer style={{ padding: '4rem 2rem', borderTop: '1px solid #f1f5f9', textAlign: 'center' }}>
                <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>
                    © 2026 SmartLife Management System. All rights reserved.
                </p>
            </footer>
        </div>
    );
};

export default Landing;
