import { useState, useEffect, useCallback } from 'react';
import { 
    Plus, 
    Zap, 
    Calendar, 
    Trash2, 
    CheckCircle2, 
    Circle,
    Search,
    X
} from 'lucide-react';
import API from '../services/api';
import { toast } from 'react-hot-toast';
import { format, subDays, isSameDay } from 'date-fns';
import HabitCalendar from '../components/habits/HabitCalendar';
import Skeleton from '../components/ui/Skeleton';
import { triggerCelebration } from '../utils/celebration';

const Habits = () => {
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedHabitId, setSelectedHabitId] = useState(null);
    const [newHabit, setNewHabit] = useState({
        name: '',
        frequency: 'Daily',
        goal_days: 30
    });

    const last7Days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i)).reverse();

    const isLogged = (habit, date) => {
        if (!habit.logs) return false;
        const targetDate = format(date, 'yyyy-MM-dd');
        return habit.logs?.some(log => {
            const logDate = typeof log.log_date === 'string' 
                ? log.log_date.split('T')[0] 
                : format(new Date(log.log_date), 'yyyy-MM-dd');
            return logDate === targetDate;
        });
    };

    const fetchHabits = useCallback(async () => {
        try {
            const { data } = await API.get('/habits', { params: { search } });
            setHabits(data);
            setLoading(false);
        } catch {
            toast.error('Failed to fetch habits');
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchHabits();
        }, 300);
        return () => clearTimeout(delaySearch);
    }, [fetchHabits]);

    const handleCreateHabit = async (e) => {
        e.preventDefault();
        try {
            await API.post('/habits', newHabit);
            toast.success('Habit created');
            setShowModal(false);
            setNewHabit({ name: '', frequency: 'Daily', goal_days: 30 });
            fetchHabits();
        } catch {
            toast.error('Failed to create habit');
        }
    };

    const handleToggleLog = async (habitId, date) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        const habit = habits.find(h => h.id === habitId);
        const alreadyLogged = isLogged(habit, date);

        try {
            if (alreadyLogged) {
                await API.delete(`/habits/${habitId}/log?date=${dateStr}`);
                toast.success('Habit unlogged');
            } else {
                await API.post(`/habits/${habitId}/log`, { date: dateStr });
                toast.success('Habit logged! Keep it up!');
                if (isSameDay(date, new Date())) {
                    triggerCelebration();
                }
            }
            fetchHabits();
        } catch {
            toast.error('Failed to update habit log');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this habit?')) return;
        try {
            await API.delete(`/habits/${id}`);
            toast.success('Habit removed');
            fetchHabits();
        } catch {
            toast.error('Failed to delete habit');
        }
    };

    const calculateStreak = (logs) => {
        if (!logs || logs.length === 0) return 0;
        
        // Extract just the YYYY-MM-DD part from logs and sort descending
        const loggedDates = logs.map(l => {
            return typeof l.log_date === 'string' 
                ? l.log_date.split('T')[0] 
                : format(new Date(l.log_date), 'yyyy-MM-dd');
        });
        
        const uniqueDates = [...new Set(loggedDates)].sort().reverse();
        
        let streak = 0;
        let currentDate = new Date();
        
        const todayStr = format(currentDate, 'yyyy-MM-dd');
        const yesterdayStr = format(subDays(currentDate, 1), 'yyyy-MM-dd');
        
        // If not logged today AND not logged yesterday, streak is broken
        if (!uniqueDates.includes(todayStr) && !uniqueDates.includes(yesterdayStr)) {
            return 0;
        }

        // Start checking from either today (if logged) or yesterday (if logged)
        let checkDate = uniqueDates.includes(todayStr) ? currentDate : subDays(currentDate, 1);
        
        // We need a safe limit for the loop, but uniqueDates.length is usually enough 
        // since we check one day at a time
        for (let i = 0; i < 365; i++) { // Max 1 year for safety
            const checkDateStr = format(checkDate, 'yyyy-MM-dd');
            if (uniqueDates.includes(checkDateStr)) {
                streak++;
                checkDate = subDays(checkDate, 1);
            } else {
                break;
            }
        }
        
        return streak;
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Habit Tracker</h1>
                    <p className="text-muted">Consistency is the key to mastery.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={20} /> New Habit
                </button>
            </div>

            <div className="glass" style={{ padding: '0.75rem 1.25rem', marginBottom: '2rem', display: 'flex', gap: '1rem', borderRadius: '12px' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input 
                        type="text" 
                        placeholder="Search your habits..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ paddingLeft: '40px', background: 'transparent', border: 'none', width: '100%', outline: 'none', color: 'white' }} 
                    />
                </div>
                {search && (
                    <button onClick={() => setSearch('')} className="btn btn-ghost" style={{ padding: '0.5rem' }}>
                        <X size={16} />
                    </button>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    [1, 2, 3].map(i => (
                        <div key={i} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Skeleton width="40px" height="40px" borderRadius="10px" />
                                <Skeleton width="16px" height="16px" />
                            </div>
                            <Skeleton width="60%" height="24px" />
                            <Skeleton width="100%" height="10px" />
                            <Skeleton width="100%" height="40px" style={{ marginTop: '1rem' }} />
                        </div>
                    ))
                ) : habits.length === 0 ? (
                    <p className="text-muted">No habits yet. Start one today!</p>
                ) : habits.map(habit => {
                    const isLoggedToday = isLogged(habit, new Date());
                    const streak = calculateStreak(habit.logs);

                    return (
                        <div key={habit.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ width: '40px', height: '40px', background: isLoggedToday ? 'var(--primary)' : 'rgba(255,255,255,0.05)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'var(--transition)' }}>
                                    <Zap size={20} color={isLoggedToday ? 'white' : 'var(--text-muted)'} />
                                </div>
                                <button className="btn btn-ghost" onClick={() => handleDelete(habit.id)} style={{ color: '#ef4444', padding: '0.25rem' }}>
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{habit.name}</h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <p className="text-muted" style={{ fontSize: '0.875rem' }}>{habit.frequency} • Goal: {habit.goal_days} days</p>
                                    {streak > 0 && (
                                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '10px', background: 'rgba(236, 72, 153, 0.1)', color: '#ec4899', fontWeight: 600 }}>
                                            {streak} Day Streak
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* 7-Day Mini Tracker */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                {last7Days.map((date, i) => {
                                    const logged = isLogged(habit, date);
                                    const isToday = isSameDay(date, new Date());
                                    return (
                                        <div 
                                            key={i} 
                                            onClick={() => handleToggleLog(habit.id, date)}
                                            style={{ 
                                                display: 'flex', 
                                                flexDirection: 'column', 
                                                alignItems: 'center', 
                                                gap: '0.5rem', 
                                                cursor: 'pointer' 
                                            }}
                                        >
                                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: isToday ? 700 : 400 }}>
                                                {format(date, 'EEE').charAt(0)}
                                            </span>
                                            <div style={{ 
                                                width: '24px', 
                                                height: '24px', 
                                                borderRadius: '50%', 
                                                border: `2px solid ${logged ? 'var(--primary)' : 'var(--border)'}`,
                                                background: logged ? 'var(--primary)' : 'transparent',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                transition: 'all 0.2s ease'
                                            }}>
                                                {logged && <CheckCircle2 size={14} color="white" />}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                                        <span>Progress</span>
                                        <span>{Math.round((habit.logs.length / habit.goal_days) * 100)}%</span>
                                    </div>
                                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                                        <div style={{ width: `${(habit.logs.length / habit.goal_days) * 100}%`, height: '100%', background: 'var(--primary)' }}></div>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--primary)' }}>{streak}</p>
                                    <p className="text-muted" style={{ fontSize: '0.65rem', margin: 0, textTransform: 'uppercase' }}>Streak</p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                                <button 
                                    onClick={() => handleToggleLog(habit.id, new Date())}
                                    className={`btn ${isLoggedToday ? 'btn-primary' : 'btn-ghost'}`} 
                                    style={{ 
                                        flex: 2,
                                        background: isLoggedToday ? 'var(--primary)' : 'rgba(255,255,255,0.03)',
                                        border: isLoggedToday ? 'none' : '1px solid var(--border)'
                                    }}
                                >
                                    {isLoggedToday ? <><CheckCircle2 size={18} /> Done</> : <><Circle size={18} /> Mark</>}
                                </button>
                                <button 
                                    onClick={() => setSelectedHabitId(selectedHabitId === habit.id ? null : habit.id)}
                                    className="btn btn-ghost"
                                    style={{ flex: 1, border: '1px solid var(--border)' }}
                                >
                                    <Calendar size={18} />
                                </button>
                            </div>

                            {selectedHabitId === habit.id && (
                                <HabitCalendar logs={habit.logs} />
                            )}
                        </div>
                    );
                })}
            </div>

            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
                    <div className="glass" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Start New Habit</h2>
                        <form onSubmit={handleCreateHabit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Habit Name</label>
                                <input 
                                    type="text" 
                                    value={newHabit.name} 
                                    onChange={(e) => setNewHabit({...newHabit, name: e.target.value})}
                                    placeholder="e.g. Morning Meditation"
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Frequency</label>
                                <select value={newHabit.frequency} onChange={(e) => setNewHabit({...newHabit, frequency: e.target.value})}>
                                    <option value="Daily">Daily</option>
                                    <option value="Weekly">Weekly</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Goal (Days)</label>
                                <input 
                                    type="number" 
                                    value={newHabit.goal_days} 
                                    onChange={(e) => setNewHabit({...newHabit, goal_days: parseInt(e.target.value)})}
                                    min="1"
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Start Habit</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Habits;
