import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
    CheckSquare, 
    Zap, 
    Target, 
    Wallet,
    Clock,
    Activity,
    Notebook
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import API from '../services/api';
import { format } from 'date-fns';
import Skeleton from '../components/ui/Skeleton';
import StatCard from '../components/ui/StatCard';
import { getRandomQuote } from '../utils/quotes';

const Dashboard = () => {
    const [quote] = useState(getRandomQuote());
    const [summary, setSummary] = useState({
        tasks: { total: 0, completed: 0, overdue: 0 },
        habits: { active: 0, completed_today: 0 },
        goals: { total: 0, progress: 0 },
        expenses: { monthly: 0, status: '' },
        notes: { total: 0 },
        activityData: [],
        expensePieData: [],
        notifications: [],
        upcomingTasks: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const localDate = format(new Date(), 'yyyy-MM-dd');
                const localDateTime = format(new Date(), 'yyyy-MM-dd HH:mm:ss');
                const [summaryRes, notifyRes] = await Promise.all([
                    API.get(`/dashboard/summary?localDate=${localDate}&localDateTime=${localDateTime}`),
                    API.get('/notifications')
                ]);
                setSummary({ ...summaryRes.data, notifications: notifyRes.data });
                setLoading(false);
            } catch (error) {
                console.error("Error fetching summary", error);
                setLoading(false);
            }
        };
        fetchSummary();
    }, []);

    // Fallback data if real data is empty
    const activityData = summary.activityData.length > 0 ? summary.activityData : [
        { name: 'Mon', completed: 0, planned: 0 },
        { name: 'Tue', completed: 0, planned: 0 },
        { name: 'Wed', completed: 0, planned: 0 },
        { name: 'Thu', completed: 0, planned: 0 },
        { name: 'Fri', completed: 0, planned: 0 },
        { name: 'Sat', completed: 0, planned: 0 },
        { name: 'Sun', completed: 0, planned: 0 },
    ];

    const expensePieData = summary.expensePieData.length > 0 ? summary.expensePieData : [
        { name: 'No Data', value: 1, color: 'var(--border)' }
    ];


    return (
        <div>
            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Overview</h1>
                    <p className="text-muted">Here's what's happening with your goals and tasks today.</p>
                </div>
                <div className="glass" style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', maxWidth: '400px', textAlign: 'right' }}>
                    <p style={{ fontSize: '0.875rem', fontStyle: 'italic', margin: 0, color: 'var(--primary)' }}>"{quote.text}"</p>
                    <p style={{ fontSize: '0.7rem', margin: '0.25rem 0 0', opacity: 0.7 }}>— {quote.author}</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <StatCard 
                    title="Total Tasks" 
                    value={`${summary.tasks.completed}/${summary.tasks.total}`} 
                    subtitle={`${summary.tasks.overdue} overdue`}
                    icon={CheckSquare} 
                    color="#8b5cf6" 
                    gradient="linear-gradient(135deg, #8b5cf6, #c084fc)"
                    loading={loading}
                />
                <StatCard 
                    title="Active Habits" 
                    value={summary.habits.active} 
                    subtitle={summary.habits.best_streak > 0 ? `${summary.habits.best_streak} Day Best Streak` : `${summary.habits.completed_today} completed today`}
                    icon={Zap} 
                    color="#ec4899" 
                    gradient="linear-gradient(135deg, #ec4899, #f472b6)"
                    loading={loading}
                />
                <StatCard 
                    title="Goals" 
                    value={summary.goals.total} 
                    subtitle={`${summary.goals.progress}% Total Progress`} 
                    icon={Target} 
                    color="#10b981" 
                    gradient="linear-gradient(135deg, #10b981 0%, #059669 100%)"
                    loading={loading}
                />
                <StatCard 
                    title="Monthly Expenses" 
                    value={`₹${summary.expenses.monthly}`} 
                    subtitle={summary.expenses.status || 'Under budget'}
                    icon={Wallet} 
                    color="#f59e0b" 
                    gradient="linear-gradient(135deg, #f59e0b, #fbbf24)"
                    loading={loading}
                />
                <StatCard 
                    title="Notes" 
                    value={summary.notes.total} 
                    subtitle="Saved Thoughts"
                    icon={Notebook} 
                    color="#3b82f6" 
                    gradient="linear-gradient(135deg, #3b82f6, #60a5fa)"
                    loading={loading}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div className="glass-card">
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Activity size={20} /> Productivity Trends
                    </h3>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip 
                                    contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px' }}
                                    itemStyle={{ color: 'var(--text)' }}
                                />
                                <Area type="monotone" dataKey="completed" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorCompleted)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card">
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Spending Breakdown</h3>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={expensePieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {expensePieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px' }}
                                    itemStyle={{ color: 'var(--text)' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
                <div className="glass-card">
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Upcoming Deadlines</h3>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {loading ? (
                            [1, 2, 3].map(i => <Skeleton key={i} width="100%" height="70px" />)
                        ) : summary.upcomingTasks && summary.upcomingTasks.length > 0 ? (
                            summary.upcomingTasks.map((item, idx) => (
                                <div key={idx} style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '10px', borderLeft: `4px solid ${item.color || 'var(--primary)'}` }}>
                                    <h4 style={{ fontSize: '0.95rem', marginBottom: '0.25rem' }}>{item.title}</h4>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <Clock size={12} /> 
                                            {item.due_formatted || new Date(item.due).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                        {item.priority && <span style={{ marginLeft: 'auto', padding: '0.15rem 0.5rem', borderRadius: '4px', background: `${item.color}20`, color: item.color }}>{item.priority}</span>}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                                <CheckSquare size={32} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                <p className="text-muted">No upcoming deadlines.</p>
                            </div>
                        )}
                    </div>
                    <Link to="/dashboard/tasks" className="btn btn-ghost" style={{ marginTop: '1rem', width: '100%', color: 'var(--primary)' }}>View All Tasks</Link>
                </div>

                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Recent Activity</h2>
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>Latest updates</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '350px', overflowY: 'auto', paddingRight: '5px' }}>
                        {loading ? (
                            [1, 2, 3].map(i => <Skeleton key={i} width="100%" height="60px" />)
                        ) : summary.notifications.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                                <Activity size={40} style={{ opacity: 0.1, marginBottom: '1rem' }} />
                                <p className="text-muted">No recent activity found.</p>
                            </div>
                        ) : (
                            summary.notifications.map(note => (
                                <div key={note.id} style={{ display: 'flex', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)', transition: 'var(--transition)' }}>
                                    <div style={{ 
                                        width: '10px', 
                                        height: '100%', 
                                        minHeight: '10px',
                                        borderRadius: '5px', 
                                        background: note.type === 'expense' ? '#ef4444' : (note.type === 'task' ? '#3b82f6' : 'var(--primary)'),
                                        flexShrink: 0
                                    }}></div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '0.9rem', marginBottom: '0.4rem', lineHeight: 1.4 }}>{note.message}</p>
                                        <span className="text-muted" style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <Clock size={10} />
                                            {new Date(note.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
