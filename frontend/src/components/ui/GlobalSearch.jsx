/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, CheckSquare, Target, Notebook, ArrowRight, Zap } from 'lucide-react';
import API from '../../services/api';

const GlobalSearch = ({ isOpen, onClose }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState({ tasks: [], goals: [], notes: [], habits: [] });
    const [loading, setLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const navigate = useNavigate();
    const inputRef = useRef(null);

    const navigateTo = useCallback((path) => {
        navigate(path);
        onClose();
    }, [navigate, onClose]);

    const allResults = useMemo(() => [
        ...results.tasks.map(t => ({...t, type: 'task'})), 
        ...results.goals.map(g => ({...g, type: 'goal'})), 
        ...results.notes.map(n => ({...n, type: 'note'})), 
        ...results.habits.map(h => ({...h, type: 'habit'}))
    ], [results]);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
            setQuery('');
            setResults({ tasks: [], goals: [], notes: [], habits: [] });
            setSelectedIndex(0);
        }

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
            
            if (allResults.length > 0) {
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setSelectedIndex(prev => (prev + 1) % allResults.length);
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setSelectedIndex(prev => (prev - 1 + allResults.length) % allResults.length);
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    const selected = allResults[selectedIndex];
                    if (selected) {
                        const paths = { task: '/dashboard/tasks', goal: '/dashboard/goals', note: '/dashboard/notes', habit: '/dashboard/habits' };
                        navigateTo(paths[selected.type]);
                    }
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, allResults, selectedIndex, navigateTo]);

    useEffect(() => {
        const handleSearch = async () => {
            if (query.length < 2) {
                setResults({ tasks: [], goals: [], notes: [], habits: [] });
                return;
            }
            setLoading(true);
            try {
                // Fetching from multiple endpoints
                const [tasksRes, goalsRes, notesRes, habitsRes] = await Promise.all([
                    API.get(`/tasks?search=${query}`),
                    API.get(`/goals?search=${query}`),
                    API.get(`/notes?search=${query}`),
                    API.get(`/habits?search=${query}`)
                ]);
                setResults({
                    tasks: tasksRes.data.slice(0, 3),
                    goals: goalsRes.data.slice(0, 3),
                    notes: notesRes.data.slice(0, 3),
                    habits: habitsRes.data.slice(0, 3)
                });
                setSelectedIndex(0);
            } catch (error) {
                console.error("Search failed", error);
            } finally {
                setLoading(false);
            }
        };

        const timer = setTimeout(handleSearch, 300);
        return () => clearTimeout(timer);
    }, [query]);

    if (!isOpen) return null;

    const hasResults = allResults.length > 0;

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', paddingTop: '10vh', zIndex: 1100 }}>
            <div className="glass" style={{ width: '90%', maxWidth: '600px', height: 'fit-content', maxHeight: '70vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 0 50px rgba(0,0,0,0.5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', padding: '1.25rem', borderBottom: '1px solid var(--border)' }}>
                    <Search size={20} color="var(--primary)" style={{ marginRight: '1rem' }} />
                    <input 
                        ref={inputRef}
                        type="text" 
                        placeholder="Search for tasks, goals, notes..." 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        style={{ flex: 1, background: 'transparent', border: 'none', fontSize: '1.1rem', outline: 'none', color: 'white' }}
                    />
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{ overflowY: 'auto', padding: '1rem' }}>
                    {loading && <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>Searching...</p>}
                    
                    {!loading && !hasResults && query.length >= 2 && (
                        <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>No results found for "{query}"</p>
                    )}

                    {!loading && query.length < 2 && (
                        <div style={{ padding: '1rem' }}>
                            <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>Suggestions</p>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                {['Work tasks', 'Reading list', 'Fitness goals', 'Monthly budget'].map(s => (
                                    <button key={s} onClick={() => setQuery(s)} className="btn btn-ghost" style={{ justifyContent: 'flex-start', fontSize: '0.9rem', color: 'var(--primary)' }}>
                                        <ArrowRight size={14} style={{ marginRight: '0.5rem' }} /> {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {hasResults && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {allResults.map((item, index) => {
                                const isSelected = index === selectedIndex;
                                const showHeader = index === 0 || allResults[index-1].type !== item.type;
                                const Icon = { task: CheckSquare, goal: Target, note: Notebook, habit: Zap }[item.type];
                                const color = { task: 'var(--primary)', goal: '#10b981', note: '#ec4899', habit: '#f59e0b' }[item.type];
                                const paths = { task: '/dashboard/tasks', goal: '/dashboard/goals', note: '/dashboard/notes', habit: '/dashboard/habits' };

                                return (
                                    <div key={`${item.type}-${item.id}`}>
                                        {showHeader && (
                                            <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem', marginTop: index === 0 ? 0 : '1rem', fontWeight: 700, letterSpacing: '0.05em' }}>
                                                {item.type}s
                                            </p>
                                        )}
                                        <div 
                                            onClick={() => navigateTo(paths[item.type])} 
                                            onMouseEnter={() => setSelectedIndex(index)}
                                            className="glass-card" 
                                            style={{ 
                                                padding: '0.75rem 1rem', 
                                                marginBottom: '0.25rem', 
                                                cursor: 'pointer', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: '1rem',
                                                background: isSelected ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.02)',
                                                border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border)',
                                                transform: isSelected ? 'translateX(5px)' : 'none',
                                                transition: 'all 0.2s ease'
                                            }}
                                        >
                                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <Icon size={16} color={color} />
                                            </div>
                                            <span style={{ fontWeight: isSelected ? 600 : 400 }}>{item.title || item.name}</span>
                                            {isSelected && <ArrowRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div style={{ padding: '0.75rem 1.25rem', background: 'rgba(255,255,255,0.02)', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '1.5rem' }}>
                    <span><kbd style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 5px', borderRadius: '4px' }}>ESC</kbd> to close</span>
                    <span><kbd style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 5px', borderRadius: '4px' }}>↵</kbd> to select</span>
                </div>
            </div>
        </div>
    );
};

export default GlobalSearch;
