import { Link } from 'react-router-dom';

const Logo = ({ light = false }) => {
    return (
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
            <div style={{ 
                width: '32px', 
                height: '32px', 
                border: `2px solid ${light ? '#ffffff' : '#26a69a'}`, 
                borderRadius: '6px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center' 
            }}>
                <div style={{ 
                    width: '16px', 
                    height: '16px', 
                    background: light ? '#ffffff' : '#26a69a', 
                    borderRadius: '2px' 
                }}></div>
            </div>
            <h2 style={{ 
                fontSize: '1.5rem', 
                margin: 0, 
                fontWeight: 800, 
                color: light ? '#ffffff' : '#1e293b',
                letterSpacing: '-0.02em'
            }}>
                SmartLife
            </h2>
        </Link>
    );
};

export default Logo;
