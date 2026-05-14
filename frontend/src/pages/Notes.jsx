import { useState, useEffect, useCallback } from 'react';
import { 
    Plus, 
    Notebook,
    Search, 
    Trash2, 
    Edit, 
    Calendar,
    StickyNote,
    X
} from 'lucide-react';
import API from '../services/api';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import Skeleton from '../components/ui/Skeleton';

const Notes = () => {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedNote, setSelectedNote] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        content: ''
    });

    const fetchNotes = useCallback(async () => {
        try {
            const { data } = await API.get('/notes', { params: { search } });
            setNotes(data);
            setLoading(false);
        } catch {
            toast.error('Failed to fetch notes');
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchNotes();
        }, 300);
        return () => clearTimeout(delaySearch);
    }, [fetchNotes]);

    const handleSaveNote = async (e) => {
        e.preventDefault();
        try {
            if (selectedNote) {
                await API.put(`/notes/${selectedNote.id}`, formData);
                toast.success('Note updated');
            } else {
                await API.post('/notes', formData);
                toast.success('Note saved');
            }
            setShowModal(false);
            setFormData({ title: '', content: '' });
            setSelectedNote(null);
            fetchNotes();
        } catch {
            toast.error('Failed to save note');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this note?')) return;
        try {
            await API.delete(`/notes/${id}`);
            toast.success('Note removed');
            fetchNotes();
        } catch {
            toast.error('Failed to delete note');
        }
    };

    const openEdit = (note) => {
        setSelectedNote(note);
        setFormData({ title: note.title, content: note.content });
        setShowModal(true);
    };

    const openCreate = () => {
        setSelectedNote(null);
        setFormData({ title: '', content: '' });
        setShowModal(true);
    };

    return (
        <div className="page-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.025em' }}>Personal Journal</h1>
                    <p className="text-muted" style={{ fontSize: '1.1rem' }}>Capture your thoughts, ideas, and memories in a focused space.</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate} style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 10px 20px rgba(139, 92, 246, 0.3)' }}>
                    <Plus size={22} /> <span>New Entry</span>
                </button>
            </div>

            <div className="glass" style={{ padding: '0.75rem 1.25rem', marginBottom: '2.5rem', display: 'flex', gap: '1rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input 
                        type="text" 
                        placeholder="Search your journal entries..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ paddingLeft: '45px', background: 'transparent', border: 'none', fontSize: '1rem', width: '100%', outline: 'none', color: 'white' }} 
                    />
                </div>
                {search && (
                    <button onClick={() => setSearch('')} className="btn btn-ghost" style={{ padding: '0.5rem' }}>
                        <X size={18} />
                    </button>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
                {loading ? (
                    [1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '280px', borderRadius: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                <Skeleton width="48px" height="48px" borderRadius="14px" />
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <Skeleton width="32px" height="32px" borderRadius="8px" />
                                    <Skeleton width="32px" height="32px" borderRadius="8px" />
                                </div>
                            </div>
                            <Skeleton width="85%" height="28px" style={{ marginBottom: '1rem' }} />
                            <Skeleton width="100%" height="100px" style={{ marginBottom: '1rem' }} />
                            <div style={{ marginTop: 'auto' }}>
                                <Skeleton width="40%" height="14px" />
                            </div>
                        </div>
                    ))
                ) : notes.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem 2rem', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '2px dashed var(--border)' }}>
                        <div style={{ width: '80px', height: '80px', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--primary)' }}>
                            <Notebook size={40} />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>No entries found</h2>
                        <p className="text-muted" style={{ marginBottom: '2rem' }}>{search ? `No results for "${search}"` : "Start your journey by writing your first journal entry."}</p>
                        {!search && <button className="btn btn-primary" onClick={openCreate}>Create First Note</button>}
                    </div>
                ) : notes.map(note => (
                    <div key={note.id} className="glass-card hover-lift" style={{ display: 'flex', flexDirection: 'column', height: '280px', borderRadius: '20px', padding: '1.75rem', border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                            <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.05))', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                                <StickyNote size={24} />
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button className="btn btn-ghost" onClick={() => openEdit(note)} style={{ padding: '0.5rem', color: 'var(--text-muted)', borderRadius: '10px' }}><Edit size={18} /></button>
                                <button className="btn btn-ghost" onClick={() => handleDelete(note.id)} style={{ padding: '0.5rem', color: '#ef4444', borderRadius: '10px' }}><Trash2 size={18} /></button>
                            </div>
                        </div>

                        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{note.title}</h3>
                        <p className="text-muted" style={{ fontSize: '0.95rem', flex: 1, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', lineHeight: 1.6 }}>
                            {note.content}
                        </p>
                        
                        <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                            <Calendar size={14} style={{ opacity: 0.6 }} />
                            {format(new Date(note.updated_at), 'MMM d, yyyy • h:mm a')}
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, backdropFilter: 'blur(12px)', padding: '1rem' }}>
                    <div className="glass modal-appear" style={{ width: '100%', maxWidth: '700px', padding: '3rem', borderRadius: '28px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                            <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.025em' }}>{selectedNote ? 'Edit Entry' : 'New Journal Entry'}</h2>
                            <button className="btn btn-ghost" onClick={() => setShowModal(false)} style={{ padding: '0.5rem', borderRadius: '50%' }}><X size={24} /></button>
                        </div>
                        
                        <form onSubmit={handleSaveNote} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                            <div className="input-group">
                                <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>Entry Title</label>
                                <input 
                                    type="text" 
                                    value={formData.title} 
                                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                                    placeholder="What's on your mind today?"
                                    required
                                    style={{ padding: '1rem 1.25rem', fontSize: '1.1rem', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', width: '100%' }}
                                />
                            </div>
                            <div className="input-group">
                                <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>The Details</label>
                                <textarea 
                                    value={formData.content} 
                                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                                    placeholder="Start writing..."
                                    rows="10"
                                    required
                                    style={{ padding: '1.25rem', fontSize: '1rem', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', width: '100%', resize: 'none', lineHeight: 1.6 }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1.25rem', marginTop: '1rem' }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '1rem', borderRadius: '14px', fontWeight: 600 }}>Discard</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '1rem', borderRadius: '14px', fontWeight: 700, fontSize: '1.1rem', boxShadow: '0 10px 20px rgba(139, 92, 246, 0.3)' }}>Save Entry</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Notes;
