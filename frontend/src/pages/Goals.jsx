import { useState, useEffect, useCallback } from 'react';
import { 
    Plus, 
    Target, 
    Trash2, 
    CheckCircle2, 
    Circle,
    Flag,
    Search,
    X
} from 'lucide-react';
import API from '../services/api';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import Skeleton from '../components/ui/Skeleton';
import { triggerCelebration } from '../utils/celebration';

const Goals = () => {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [newGoal, setNewGoal] = useState({
        title: '',
        description: '',
        target_date: format(new Date(), 'yyyy-MM-dd')
    });

    const fetchGoals = useCallback(async () => {
        try {
            const { data } = await API.get('/goals', { params: { search } });
            setGoals(data);
            setLoading(false);
        } catch {
            toast.error('Failed to fetch goals');
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchGoals();
        }, 300);
        return () => clearTimeout(delaySearch);
    }, [fetchGoals]);

    const handleCreateGoal = async (e) => {
        e.preventDefault();
        try {
            await API.post('/goals', newGoal);
            toast.success('Goal created');
            setShowModal(false);
            setNewGoal({ title: '', description: '', target_date: format(new Date(), 'yyyy-MM-dd') });
            fetchGoals();
        } catch {
            toast.error('Failed to create goal');
        }
    };

    const handleToggleMilestone = async (milestone) => {
        try {
            const newStatus = milestone.status === 'Completed' ? 'Pending' : 'Completed';
            await API.put(`/goals/milestones/${milestone.id}`, { status: newStatus });
            if (newStatus === 'Completed') triggerCelebration();
            fetchGoals();
        } catch {
            toast.error('Failed to update milestone');
        }
    };

    const handleAddMilestone = async (goalId) => {
        const title = window.prompt('Enter milestone title:');
        if (!title) return;
        try {
            await API.post(`/goals/${goalId}/milestones`, { title });
            toast.success('Milestone added');
            fetchGoals();
        } catch {
            toast.error('Failed to add milestone');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this goal?')) return;
        try {
            await API.delete(`/goals/${id}`);
            toast.success('Goal removed');
            fetchGoals();
        } catch {
            toast.error('Failed to delete goal');
        }
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Goals</h1>
                    <p className="text-muted">Break down your big dreams into small steps.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={20} /> Create Goal
                </button>
            </div>

            <div className="glass" style={{ padding: '0.75rem 1.25rem', marginBottom: '2rem', display: 'flex', gap: '1rem', borderRadius: '12px' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input 
                        type="text" 
                        placeholder="Search your goals..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ paddingLeft: '40px', background: 'transparent', border: 'none', width: '100%', outline: 'none', color: 'white' }} 
                    />
                    {search && (
                        <button onClick={() => setSearch('')} className="btn btn-ghost" style={{ position: 'absolute', right: '5px', top: '50%', transform: 'translateY(-50%)', padding: '0.25rem' }}>
                            <X size={16} />
                        </button>
                    )}
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {loading ? (
                    [1, 2].map(i => (
                        <div key={i} className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                <Skeleton width="60px" height="60px" borderRadius="15px" />
                                <div style={{ flex: 1 }}>
                                    <Skeleton width="40%" height="24px" style={{ marginBottom: '0.5rem' }} />
                                    <Skeleton width="20%" height="16px" />
                                </div>
                            </div>
                            <Skeleton width="100%" height="60px" />
                            <Skeleton width="100%" height="10px" />
                        </div>
                    ))
                ) : goals.length === 0 ? (
                    <p className="text-muted">No goals set yet. What do you want to achieve?</p>
                ) : goals.map(goal => {
                    const completedMilestones = goal.milestones.filter(m => m.status === 'Completed').length;
                    const totalMilestones = goal.milestones.length;
                    const progress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

                    return (
                        <div key={goal.id} className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                    <div style={{ width: '60px', height: '60px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                                        <Target size={30} />
                                    </div>
                                    <div>
                                        <h2 style={{ fontSize: '1.5rem', margin: 0 }}>{goal.title}</h2>
                                        <p className="text-muted" style={{ fontSize: '0.875rem' }}>Target Date: {goal.target_date}</p>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button className="btn btn-ghost" onClick={() => handleDelete(goal.id)} style={{ color: '#ef4444' }}><Trash2 size={20} /></button>
                                </div>
                            </div>

                            <p className="text-muted">{goal.description}</p>

                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.875rem', fontWeight: 600 }}>
                                    <span>Goal Progress</span>
                                    <span>{progress}%</span>
                                </div>
                                <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                                    <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #10b981, #34d399)', transition: 'width 0.5s ease' }}></div>
                                </div>
                            </div>

                            <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '12px', padding: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Flag size={16} /> Milestones</h4>
                                    <button onClick={() => handleAddMilestone(goal.id)} className="btn btn-ghost" style={{ fontSize: '0.75rem', color: 'var(--primary)', padding: '0.25rem 0.5rem' }}>+ Add Milestone</button>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                                    {goal.milestones.map(milestone => (
                                        <div key={milestone.id} onClick={() => handleToggleMilestone(milestone)} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '8px', transition: 'var(--transition)' }}>
                                            {milestone.status === 'Completed' ? <CheckCircle2 size={18} color="#10b981" /> : <Circle size={18} color="var(--text-muted)" />}
                                            <span style={{ fontSize: '0.875rem', textDecoration: milestone.status === 'Completed' ? 'line-through' : 'none' }}>{milestone.title}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
                    <div className="glass" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Set New Goal</h2>
                        <form onSubmit={handleCreateGoal} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Goal Title</label>
                                <input 
                                    type="text" 
                                    value={newGoal.title} 
                                    onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                                    placeholder="e.g. Master React Development"
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Description</label>
                                <textarea 
                                    value={newGoal.description} 
                                    onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                                    placeholder="Describe your vision..."
                                    rows="3"
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Target Date</label>
                                <input 
                                    type="date" 
                                    value={newGoal.target_date} 
                                    onChange={(e) => setNewGoal({...newGoal, target_date: e.target.value})}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create Goal</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Goals;
