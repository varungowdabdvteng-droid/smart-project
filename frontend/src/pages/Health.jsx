import { useState, useEffect } from 'react';
import { Heart, Droplets, Moon, Zap, Activity, TrendingUp, Plus, Check } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const STORAGE_KEY = 'slms_health_logs';

const loadLogs = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch { return {}; }
};

const saveLogs = (logs) => localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));

const todayKey = () => format(new Date(), 'yyyy-MM-dd');

// ─── Ring Component ───────────────────────────────────────────────────────────
const Ring = ({ pct, color, size = 120, strokeWidth = 12, label, value, unit }) => {
    const r = (size - strokeWidth) / 2;
    const circ = 2 * Math.PI * r;
    const [animated, setAnimated] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => setAnimated(pct), 200);
        return () => clearTimeout(timer);
    }, [pct]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ position: 'relative', width: size, height: size }}>
                <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx={size / 2} cy={size / 2} r={r}
                        fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} />
                    <circle cx={size / 2} cy={size / 2} r={r}
                        fill="none" stroke={color} strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        strokeDashoffset={circ - (animated / 100) * circ}
                        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 8px ${color})` }} />
                </svg>
                <div style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center'
                }}>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color }}>{value}</span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{unit}</span>
                </div>
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>{label}</span>
        </div>
    );
};

// ─── Quick-Log Button ─────────────────────────────────────────────────────────
const QuickBtn = ({ label, done, onClick, color }) => (
    <button onClick={onClick} style={{
        padding: '0.6rem 1rem', borderRadius: '999px', border: 'none', cursor: 'pointer',
        background: done ? color : 'rgba(255,255,255,0.05)',
        color: done ? '#fff' : 'var(--text-muted)',
        fontSize: '0.8rem', fontWeight: 600,
        display: 'flex', alignItems: 'center', gap: '0.4rem',
        transition: 'all 0.25s ease',
        boxShadow: done ? `0 4px 15px ${color}50` : 'none',
        transform: done ? 'scale(1.05)' : 'scale(1)'
    }}>
        {done ? <Check size={14} /> : <Plus size={14} />} {label}
    </button>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
const Health = () => {
    const today = todayKey();
    const allLogs = loadLogs();
    const todayLogs = allLogs[today] || {
        water: 0,      // glasses (1 glass = 250ml)
        steps: 0,
        sleep: 0,
        meals: [],
        mood: null,
        heartRate: null,
        exercise: []
    };

    const [data, setData] = useState(todayLogs);

    const save = (updated) => {
        setData(updated);
        const all = loadLogs();
        all[today] = updated;
        saveLogs(all);
    };

    // ── Water ──────────────────────────────────────────────────────────────────
    const addWater = () => {
        const updated = { ...data, water: data.water + 1 };
        save(updated);
        if (updated.water === 8) { toast.success('🎉 Daily water goal reached!'); }
        else toast.success(`💧 +1 glass logged! (${updated.water}/8)`);
    };
    const removeWater = () => {
        if (data.water === 0) return;
        save({ ...data, water: data.water - 1 });
    };

    // ── Steps ──────────────────────────────────────────────────────────────────
    const stepOptions = [1000, 2000, 3000, 5000];
    const addSteps = (n) => {
        const updated = { ...data, steps: data.steps + n };
        save(updated);
        toast.success(`🚶 +${n.toLocaleString()} steps added`);
    };

    // ── Sleep ──────────────────────────────────────────────────────────────────
    const sleepOptions = [5, 6, 7, 7.5, 8, 9];
    const setSleep = (h) => {
        save({ ...data, sleep: h });
        toast.success(`😴 Logged ${h}h of sleep`);
    };

    // ── Meals ──────────────────────────────────────────────────────────────────
    const mealOptions = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
    const toggleMeal = (m) => {
        const meals = data.meals.includes(m) ? data.meals.filter(x => x !== m) : [...data.meals, m];
        save({ ...data, meals });
        toast.success(meals.includes(m) ? `🍽️ ${m} logged` : `↩️ ${m} removed`);
    };

    // ── Mood ───────────────────────────────────────────────────────────────────
    const moods = [
        { label: 'Great', emoji: '😄', color: '#10b981' },
        { label: 'Good', emoji: '😊', color: '#3b82f6' },
        { label: 'Okay', emoji: '😐', color: '#f59e0b' },
        { label: 'Low', emoji: '😔', color: '#8b5cf6' },
        { label: 'Bad', emoji: '😞', color: '#ef4444' }
    ];
    const setMood = (m) => {
        save({ ...data, mood: m });
        toast.success(`${m.emoji} Mood logged: ${m.label}`);
    };

    // ── Exercise ───────────────────────────────────────────────────────────────
    const exerciseOptions = [
        { label: 'Walk', emoji: '🚶', cal: 150 },
        { label: 'Run', emoji: '🏃', cal: 300 },
        { label: 'Yoga', emoji: '🧘', cal: 100 },
        { label: 'Gym', emoji: '💪', cal: 350 },
        { label: 'Cycle', emoji: '🚴', cal: 250 },
        { label: 'Swim', emoji: '🏊', cal: 280 }
    ];
    const toggleExercise = (ex) => {
        const list = data.exercise.map(e => e.label);
        const exercise = list.includes(ex.label)
            ? data.exercise.filter(e => e.label !== ex.label)
            : [...data.exercise, ex];
        save({ ...data, exercise });
        toast.success(list.includes(ex.label) ? `↩️ ${ex.label} removed` : `${ex.emoji} ${ex.label} logged (+${ex.cal} kcal)`);
    };

    // ── Heart Rate (quick presets) ─────────────────────────────────────────────
    const hrOptions = [60, 70, 75, 80, 90, 100];
    const setHeartRate = (v) => {
        save({ ...data, heartRate: v });
        toast.success(`❤️ Heart rate: ${v} bpm`);
    };

    // ── Derived KPIs ──────────────────────────────────────────────────────────
    const waterPct = Math.min((data.water / 8) * 100, 100);
    const stepsPct = Math.min((data.steps / 10000) * 100, 100);
    const sleepPct = Math.min((data.sleep / 9) * 100, 100);
    const calBurned = data.exercise.reduce((s, e) => s + e.cal, 0);
    const calPct = Math.min((calBurned / 500) * 100, 100);

    // ── History (last 7 days) ─────────────────────────────────────────────────
    const history = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const k = format(d, 'yyyy-MM-dd');
        const l = allLogs[k] || {};
        return { label: format(d, 'EEE'), water: l.water || 0, steps: l.steps || 0, sleep: l.sleep || 0 };
    });

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }} className="page-fade-in">
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Heart size={32} color="#ef4444" style={{ filter: 'drop-shadow(0 0 8px #ef444466)' }} />
                    Health Tracker
                </h1>
                <p className="text-muted">Tap to log — no typing needed. Stay healthy effortlessly.</p>
            </div>

            {/* KPI Rings */}
            <div className="glass" style={{ padding: '2rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '2rem' }}>
                <Ring pct={waterPct}  color="#3b82f6" value={data.water}    unit="glasses" label="Hydration" />
                <Ring pct={stepsPct}  color="#10b981" value={(data.steps).toLocaleString()} unit="steps" label="Steps" />
                <Ring pct={sleepPct}  color="#8b5cf6" value={data.sleep || '—'} unit="hours" label="Sleep" />
                <Ring pct={calPct}    color="#f59e0b" value={calBurned}     unit="kcal"   label="Burned" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>

                {/* Water */}
                <div className="glass-card">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <Droplets size={20} color="#3b82f6" /> Water Intake
                        <span style={{ marginLeft: 'auto', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{data.water}/8 glasses</span>
                    </h3>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {[...Array(8)].map((_, i) => (
                            <div key={i} onClick={i < data.water ? removeWater : addWater}
                                style={{
                                    width: '36px', height: '36px', borderRadius: '8px', cursor: 'pointer',
                                    background: i < data.water ? '#3b82f6' : 'rgba(255,255,255,0.05)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
                                    transition: 'all 0.2s ease', boxShadow: i < data.water ? '0 4px 12px #3b82f650' : 'none',
                                    transform: i < data.water ? 'scale(1.1)' : 'scale(1)'
                                }}>💧</div>
                        ))}
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
                        Tap a drop to add, tap filled to remove
                    </p>
                </div>

                {/* Steps */}
                <div className="glass-card">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <Activity size={20} color="#10b981" /> Steps Today
                        <span style={{ marginLeft: 'auto', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{data.steps.toLocaleString()}/10,000</span>
                    </h3>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {stepOptions.map(n => (
                            <QuickBtn key={n} label={`+${(n/1000).toFixed(0)}K`} color="#10b981" done={false} onClick={() => addSteps(n)} />
                        ))}
                    </div>
                    <div style={{ marginTop: '1rem', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '999px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${stepsPct}%`, background: 'linear-gradient(90deg, #10b981, #34d399)', transition: 'width 1s ease', borderRadius: '999px' }} />
                    </div>
                </div>

                {/* Sleep */}
                <div className="glass-card">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <Moon size={20} color="#8b5cf6" /> Sleep Duration
                    </h3>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {sleepOptions.map(h => (
                            <QuickBtn key={h} label={`${h}h`} color="#8b5cf6" done={data.sleep === h} onClick={() => setSleep(h)} />
                        ))}
                    </div>
                </div>

                {/* Mood */}
                <div className="glass-card">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <span style={{ fontSize: '1.2rem' }}>🧠</span> Mood Check-in
                    </h3>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        {moods.map(m => (
                            <button key={m.label} onClick={() => setMood(m)} style={{
                                background: data.mood?.label === m.label ? `${m.color}25` : 'rgba(255,255,255,0.04)',
                                border: `2px solid ${data.mood?.label === m.label ? m.color : 'transparent'}`,
                                borderRadius: '12px', padding: '0.6rem 0.9rem', cursor: 'pointer',
                                color: 'var(--text)', fontSize: '1rem',
                                transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column',
                                alignItems: 'center', gap: '0.25rem'
                            }}>
                                <span style={{ fontSize: '1.6rem' }}>{m.emoji}</span>
                                <span style={{ fontSize: '0.7rem', color: data.mood?.label === m.label ? m.color : 'var(--text-muted)', fontWeight: 600 }}>{m.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Meals */}
                <div className="glass-card">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <span style={{ fontSize: '1.2rem' }}>🍽️</span> Meals Today
                    </h3>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {mealOptions.map(m => (
                            <QuickBtn key={m} label={m} color="#f59e0b" done={data.meals.includes(m)} onClick={() => toggleMeal(m)} />
                        ))}
                    </div>
                </div>

                {/* Exercise */}
                <div className="glass-card">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <Zap size={20} color="#f59e0b" /> Exercise
                        {data.exercise.length > 0 && (
                            <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#f59e0b', fontWeight: 700 }}>
                                🔥 {calBurned} kcal
                            </span>
                        )}
                    </h3>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {exerciseOptions.map(ex => (
                            <QuickBtn key={ex.label} label={`${ex.emoji} ${ex.label}`} color="#f59e0b"
                                done={data.exercise.some(e => e.label === ex.label)}
                                onClick={() => toggleExercise(ex)} />
                        ))}
                    </div>
                </div>

                {/* Heart Rate */}
                <div className="glass-card">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <Heart size={20} color="#ef4444" /> Heart Rate
                        {data.heartRate && (
                            <span style={{ marginLeft: 'auto', fontSize: '1rem', fontWeight: 700, color: '#ef4444' }}>
                                {data.heartRate} bpm
                            </span>
                        )}
                    </h3>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {hrOptions.map(v => (
                            <QuickBtn key={v} label={`${v} bpm`} color="#ef4444" done={data.heartRate === v} onClick={() => setHeartRate(v)} />
                        ))}
                    </div>
                    {data.heartRate && (
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
                            {data.heartRate < 60 ? '⚠️ Below normal range'
                                : data.heartRate <= 80 ? '✅ Healthy resting rate'
                                    : data.heartRate <= 100 ? '⚡ Slightly elevated — normal after activity'
                                        : '⚠️ Elevated — consider resting'}
                        </p>
                    )}
                </div>

                {/* Weekly History */}
                <div className="glass-card" style={{ gridColumn: '1 / -1' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <TrendingUp size={20} color="var(--primary)" /> This Week
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem' }}>
                        {history.map((d, i) => (
                            <div key={i} style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.5rem' }}>{d.label}</p>
                                {/* Water bar */}
                                <div title={`${d.water} glasses`} style={{
                                    height: `${Math.max(4, (d.water / 8) * 60)}px`, background: '#3b82f620',
                                    borderRadius: '4px', overflow: 'hidden', marginBottom: '3px', transition: 'height 0.5s'
                                }}>
                                    <div style={{ height: '100%', background: '#3b82f6', borderRadius: '4px', opacity: 0.8 }} />
                                </div>
                                <p style={{ fontSize: '0.55rem', color: '#3b82f6' }}>{d.water}💧</p>
                            </div>
                        ))}
                    </div>
                    <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', justifyContent: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span><span style={{ color: '#3b82f6' }}>■</span> Water</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Health;
