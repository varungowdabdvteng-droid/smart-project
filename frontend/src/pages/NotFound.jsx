import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            textAlign: 'center',
            background: 'radial-gradient(ellipse at center, #1e293b 0%, #0f172a 100%)',
            padding: '2rem',
            gap: '2rem'
        }}>
            <div style={{
                fontSize: '8rem',
                fontWeight: 900,
                background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: 1,
                letterSpacing: '-0.05em'
            }}>
                404
            </div>

            <div>
                <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Page Not Found</h1>
                <p className="text-muted" style={{ maxWidth: '400px', lineHeight: 1.7 }}>
                    The page you're looking for doesn't exist or has been moved. Let's get you back on track.
                </p>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={() => window.history.back()} className="btn btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ArrowLeft size={18} /> Go Back
                </button>
                <Link to="/" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                    <Home size={18} /> Go to Dashboard
                </Link>
            </div>

            {/* Decorative floating orbs */}
            <div style={{ position: 'fixed', top: '10%', left: '5%', width: '300px', height: '300px', background: 'rgba(139,92,246,0.05)', borderRadius: '50%', filter: 'blur(60px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '10%', right: '5%', width: '400px', height: '400px', background: 'rgba(236,72,153,0.05)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
        </div>
    );
};

export default NotFound;
