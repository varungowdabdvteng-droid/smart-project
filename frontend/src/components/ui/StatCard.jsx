import { TrendingUp } from 'lucide-react';
import Skeleton from './Skeleton';

const StatCard = ({ title, value, subtitle, icon: Icon, color, gradient, loading }) => (
    <div className="glass-card" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
            <p className="text-muted" style={{ fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>{title}</p>
            {loading ? (
                <Skeleton width="100px" height="32px" style={{ marginBottom: '0.5rem' }} />
            ) : (
                <h3 style={{ fontSize: '2rem', margin: 0, color: 'var(--text)' }}>{value}</h3>
            )}
            {loading ? (
                <Skeleton width="80px" height="16px" />
            ) : (
                subtitle && <p style={{ fontSize: '0.75rem', color: color, marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><TrendingUp size={12} /> {subtitle}</p>
            )}
        </div>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 4px 15px ${color}40` }}>
            <Icon size={24} color="white" />
        </div>
    </div>
);

export default StatCard;
