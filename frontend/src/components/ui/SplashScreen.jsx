import { useEffect, useState } from 'react';

const SplashScreen = ({ onComplete }) => {
    const [phase, setPhase] = useState(0);
    // phase 0 = logo zoom-in, 1 = tagline fade, 2 = bar fill, 3 = fade-out

    const [particles] = useState(() => [...Array(20)].map((_, i) => ({
        size: 4 + Math.random() * 6,
        left: Math.random() * 100,
        top: Math.random() * 100,
        duration: 3 + Math.random() * 2,
        delay: i * 0.2
    })));

    useEffect(() => {
        const t1 = setTimeout(() => setPhase(1), 600);
        const t2 = setTimeout(() => setPhase(2), 1300);
        const t3 = setTimeout(() => setPhase(3), 2400);
        const t4 = setTimeout(() => onComplete(), 3000);
        return () => [t1, t2, t3, t4].forEach(clearTimeout);
    }, [onComplete]);

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            opacity: phase === 3 ? 0 : 1,
            transition: 'opacity 0.6s ease',
            pointerEvents: phase === 3 ? 'none' : 'all'
        }}>
            {/* Animated background particles */}
            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                {particles.map((p, i) => (
                    <div key={i} style={{
                        position: 'absolute',
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                        borderRadius: '50%',
                        background: `hsla(${260 + i * 15}, 80%, 70%, 0.4)`,
                        left: `${p.left}%`,
                        top: `${p.top}%`,
                        animation: `float-particle ${p.duration}s ease-in-out infinite alternate`,
                        animationDelay: `${p.delay}s`
                    }} />
                ))}
            </div>

            {/* Logo */}
            <div style={{
                transform: phase >= 0 ? 'scale(1)' : 'scale(0.3)',
                opacity: phase >= 0 ? 1 : 0,
                transition: 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.5s ease',
                marginBottom: '1.5rem',
                position: 'relative'
            }}>
                <div style={{
                    width: '90px', height: '90px',
                    background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                    borderRadius: '22px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 0 60px rgba(139,92,246,0.6)',
                    animation: 'pulse-glow 2s ease-in-out infinite'
                }}>
                    <span style={{ fontSize: '2.5rem' }}>⚡</span>
                </div>
                {/* Orbiting ring */}
                <div style={{
                    position: 'absolute', inset: '-12px',
                    borderRadius: '50%',
                    border: '2px solid rgba(139,92,246,0.4)',
                    animation: 'spin 3s linear infinite'
                }} />
                <div style={{
                    position: 'absolute', inset: '-24px',
                    borderRadius: '50%',
                    border: '1px solid rgba(236,72,153,0.25)',
                    animation: 'spin 5s linear infinite reverse'
                }} />
            </div>

            {/* Title */}
            <h1 style={{
                fontSize: '3rem', fontWeight: 900,
                background: 'linear-gradient(90deg, #8b5cf6, #ec4899, #f59e0b)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.03em', margin: 0,
                opacity: phase >= 0 ? 1 : 0,
                transform: phase >= 0 ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 0.5s 0.2s, transform 0.5s 0.2s'
            }}>SmartLife</h1>

            {/* Tagline */}
            <p style={{
                color: 'rgba(255,255,255,0.6)', fontSize: '1.1rem',
                marginTop: '0.5rem', letterSpacing: '0.1em', textTransform: 'uppercase',
                opacity: phase >= 1 ? 1 : 0,
                transform: phase >= 1 ? 'translateY(0)' : 'translateY(10px)',
                transition: 'opacity 0.5s ease, transform 0.5s ease'
            }}>Your life, beautifully managed</p>

            {/* Progress bar */}
            <div style={{
                marginTop: '3rem', width: '220px', height: '4px',
                background: 'rgba(255,255,255,0.1)', borderRadius: '999px',
                overflow: 'hidden',
                opacity: phase >= 2 ? 1 : 0,
                transition: 'opacity 0.3s'
            }}>
                <div style={{
                    height: '100%',
                    background: 'linear-gradient(90deg, #8b5cf6, #ec4899)',
                    borderRadius: '999px',
                    width: phase >= 2 ? '100%' : '0%',
                    transition: 'width 1s ease'
                }} />
            </div>

            <style>{`
                @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
                @keyframes pulse-glow {
                    0%,100% { box-shadow: 0 0 60px rgba(139,92,246,0.6); }
                    50% { box-shadow: 0 0 90px rgba(236,72,153,0.8); }
                }
                @keyframes float-particle {
                    from { transform: translateY(0px) scale(1); }
                    to   { transform: translateY(-30px) scale(1.3); }
                }
            `}</style>
        </div>
    );
};

export default SplashScreen;
