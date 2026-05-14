import { useState, useEffect, useCallback } from 'react';
import { 
    Plus, 
    Search, 
    CheckCircle2, 
    Circle, 
    Clock, 
    AlertCircle,
    Trash2,
    X
} from 'lucide-react';
import API from '../services/api';
import { toast } from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';
import { format } from 'date-fns';
import { triggerCelebration } from '../utils/celebration';

const Tasks = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterPriority, setFilterPriority] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        priority: 'Medium',
        due_date: format(new Date(), "yyyy-MM-dd'T'HH:mm")
    });

    const fetchTasks = useCallback(async () => {
        try {
            const { data } = await API.get('/tasks', {
                params: { status: filterStatus, priority: filterPriority, search: searchTerm }
            });
            setTasks(data);
            setLoading(false);
        } catch {
            toast.error('Failed to fetch tasks');
            setLoading(false);
        }
    }, [filterStatus, filterPriority, searchTerm]);

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchTasks();
        }, 300);
        return () => clearTimeout(delaySearch);
    }, [fetchTasks]);

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await API.post('/tasks', newTask);
            toast.success('Task created');
            setShowModal(false);
            setNewTask({ title: '', description: '', priority: 'Medium', due_date: format(new Date(), "yyyy-MM-dd'T'HH:mm") });
            fetchTasks();
        } catch {
            toast.error('Failed to create task');
        }
    };

    const handleToggleStatus = async (task) => {
        try {
            const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
            await API.put(`/tasks/${task.id}`, { ...task, status: newStatus });
            if (newStatus === 'Completed') triggerCelebration();
            fetchTasks();
        } catch {
            toast.error('Failed to update status');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this task?')) return;
        try {
            await API.delete(`/tasks/${id}`);
            toast.success('Task deleted');
            fetchTasks();
        } catch {
            toast.error('Failed to delete task');
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'High': return '#ef4444';
            case 'Medium': return '#f59e0b';
            case 'Low': return '#10b981';
            default: return 'var(--text-muted)';
        }
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Tasks</h1>
                    <p className="text-muted">Stay organized and productive.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={20} /> Add New Task
                </button>
            </div>

            <div className="glass" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input 
                        type="text" 
                        placeholder="Search tasks..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ paddingLeft: '40px', background: 'transparent', border: 'none', width: '100%', outline: 'none', color: 'white' }} 
                    />
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')} className="btn btn-ghost" style={{ position: 'absolute', right: '5px', top: '50%', transform: 'translateY(-50%)', padding: '0.25rem' }}>
                            <X size={16} />
                        </button>
                    )}
                </div>
                <select 
                    value={filterStatus} 
                    onChange={(e) => setFilterStatus(e.target.value)}
                    style={{ width: '150px', background: 'rgba(255,255,255,0.05)' }}
                >
                    <option value="">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                </select>
                <select 
                    value={filterPriority} 
                    onChange={(e) => setFilterPriority(e.target.value)}
                    style={{ width: '150px', background: 'rgba(255,255,255,0.05)' }}
                >
                    <option value="">All Priority</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {loading ? (
                    [1, 2, 3].map(i => (
                        <div key={i} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <Skeleton width="24px" height="24px" borderRadius="50%" />
                            <div style={{ flex: 1 }}>
                                <Skeleton width="200px" height="20px" style={{ marginBottom: '0.5rem' }} />
                                <Skeleton width="150px" height="14px" />
                            </div>
                            <Skeleton width="18px" height="18px" />
                        </div>
                    ))
                ) : tasks.length === 0 ? (
                    <p className="text-muted">No tasks match your search.</p>
                ) : tasks.map(task => (
                    <div key={task.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', opacity: task.status === 'Completed' ? 0.7 : 1 }}>
                        <button 
                            onClick={() => handleToggleStatus(task)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: task.status === 'Completed' ? 'var(--primary)' : 'var(--text-muted)' }}
                        >
                            {task.status === 'Completed' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                        </button>
                        
                        <div style={{ flex: 1 }}>
                            <h3 style={{ fontSize: '1.1rem', margin: 0, textDecoration: task.status === 'Completed' ? 'line-through' : 'none' }}>{task.title}</h3>
                            <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: '0.25rem' }}>{task.description}</p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.75rem' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)' }}>
                                    <Clock size={12} /> {format(new Date(task.due_date), 'MMM d, h:mm a')}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: getPriorityColor(task.priority) }}>
                                    <AlertCircle size={12} /> {task.priority}
                                </span>
                            </div>
                        </div>

                        <button className="btn btn-ghost" onClick={() => handleDelete(task.id)} style={{ color: '#ef4444' }}>
                            <Trash2 size={18} />
                        </button>
                    </div>
                ))}
            </div>

            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
                    <div className="glass" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Create New Task</h2>
                        <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Title</label>
                                <input 
                                    type="text" 
                                    value={newTask.title} 
                                    onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                                    placeholder="Task title..."
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Description</label>
                                <textarea 
                                    value={newTask.description} 
                                    onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                                    placeholder="Task details..."
                                    rows="3"
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Priority</label>
                                    <select value={newTask.priority} onChange={(e) => setNewTask({...newTask, priority: e.target.value})}>
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Due Date</label>
                                    <input 
                                        type="datetime-local" 
                                        value={newTask.due_date} 
                                        onChange={(e) => setNewTask({...newTask, due_date: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create Task</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Tasks;
