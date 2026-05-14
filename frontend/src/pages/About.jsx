import { Link } from 'react-router-dom';
import { Shield, Heart, Sparkles, ArrowLeft } from 'lucide-react';
import Logo from '../components/common/Logo';

const About = () => {
    return (
        <div style={{ minHeight: '100vh', background: '#ffffff', color: '#334155', fontFamily: 'Inter, sans-serif' }}>
            <nav style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1200px', margin: '0 auto' }}>
                <Logo />
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', textDecoration: 'none', fontWeight: 600 }}>
                    <ArrowLeft size={18} /> Back Home
                </Link>
            </nav>

            <header style={{ padding: '4rem 2rem', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
                <h1 style={{ fontSize: '3rem', fontWeight: 900, color: '#1e293b', marginBottom: '1.5rem' }}>Our Mission</h1>
                <p style={{ fontSize: '1.25rem', lineHeight: 1.6, color: '#64748b' }}>
                    SmartLife was born out of a simple idea: that managing your daily complexity shouldn't feel complex. 
                    We build tools that bring clarity to your goals, habits, and finances.
                </p>
            </header>

            <section style={{ padding: '4rem 2rem', maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '3rem' }}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ width: '64px', height: '64px', background: '#e0f2f1', color: '#26a69a', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                            <Shield size={32} />
                        </div>
                        <h3 style={{ marginBottom: '1rem' }}>Privacy First</h3>
                        <p style={{ color: '#64748b' }}>Your data is yours. We encrypt everything and never sell your personal information.</p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ width: '64px', height: '64px', background: '#fce4ec', color: '#ec4899', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                            <Heart size={32} />
                        </div>
                        <h3 style={{ marginBottom: '1rem' }}>User Centric</h3>
                        <p style={{ color: '#64748b' }}>Every feature is designed with your productivity and mental well-being in mind.</p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ width: '64px', height: '64px', background: '#fff8e1', color: '#f59e0b', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                            <Sparkles size={32} />
                        </div>
                        <h3 style={{ marginBottom: '1rem' }}>Premium Design</h3>
                        <p style={{ color: '#64748b' }}>We believe that beautiful tools make for a more inspired and organized life.</p>
                    </div>
                </div>
            </section>

            <section style={{ padding: '6rem 2rem', background: '#f8fafc' }}>
                <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Meet the Team</h2>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }}>
                        {[1, 2, 3].map(i => (
                            <div key={i} style={{ width: '120px' }}>
                                <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: '#e2e8f0', margin: '0 auto 1rem' }}></div>
                                <p style={{ fontWeight: 600, margin: 0 }}>Team Member</p>
                                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Developer</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <footer style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                <Logo />
                <p style={{ color: '#94a3b8', marginTop: '1rem' }}>Built with ❤️ for a better life.</p>
            </footer>
        </div>
    );
};

export default About;
