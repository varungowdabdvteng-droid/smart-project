import { useState, useEffect, useCallback } from 'react';
import { 
    Plus, 
    ArrowUpCircle, 
    ArrowDownCircle, 
    Trash2, 
    PieChart as PieIcon,
    DollarSign,
    Search,
    X
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import API from '../services/api';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import Skeleton from '../components/ui/Skeleton';

const Expenses = () => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [totalMonthlyExpenses, setTotalMonthlyExpenses] = useState(0);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [categoryFormData, setCategoryFormData] = useState({ name: '', type: 'Expense' });
    const [newTransaction, setNewTransaction] = useState({
        amount: '',
        type: 'Expense',
        category_id: '',
        transaction_date: format(new Date(), 'yyyy-MM-dd'),
        description: ''
    });

    const fetchData = useCallback(async () => {
        try {
            const [transRes, catRes, anaRes] = await Promise.all([
                API.get('/expenses', { params: { search: searchTerm } }),
                API.get('/expenses/categories'),
                API.get('/expenses/analytics')
            ]);
            setTransactions(transRes.data);
            setCategories(catRes.data);
            
            // Calculate total expenses for the current month from analytics
            const currentMonth = new Date().getMonth() + 1;
            const monthlyData = anaRes.data.find(d => d.month === currentMonth);
            setTotalMonthlyExpenses(monthlyData ? parseFloat(monthlyData.expense) : 0);
            
            setLoading(false);
        } catch {
            toast.error('Failed to fetch financial data');
            setLoading(false);
        }
    }, [searchTerm]);

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchData();
        }, 300);
        return () => clearTimeout(delaySearch);
    }, [fetchData]);

    const handleAddCategory = async (e) => {
        e.preventDefault();
        try {
            await API.post('/expenses/categories', categoryFormData);
            toast.success('Category added');
            setCategoryFormData({ name: '', type: 'Expense' });
            fetchData();
        } catch {
            toast.error('Failed to add category');
        }
    };

    const handleDeleteCategory = async (id) => {
        try {
            await API.delete(`/expenses/categories/${id}`);
            toast.success('Category removed');
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete category');
        }
    };

    const handleAddTransaction = async (e) => {
        e.preventDefault();
        try {
            await API.post('/expenses', newTransaction);
            toast.success('Transaction added');
            setShowModal(false);
            setNewTransaction({ amount: '', type: 'Expense', category_id: '', transaction_date: format(new Date(), 'yyyy-MM-dd'), description: '' });
            fetchData();
        } catch {
            toast.error('Failed to add transaction');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this transaction?')) return;
        try {
            await API.delete(`/expenses/${id}`);
            toast.success('Transaction removed');
            fetchData();
        } catch {
            toast.error('Failed to delete transaction');
        }
    };

    const exportExpensesCSV = () => {
        const headers = ['Date', 'Type', 'Category', 'Amount', 'Description'];
        const csvRows = transactions.map(t => [
            t.transaction_date, // Using raw string to avoid timezone shift
            t.type,
            t.category_name,
            t.amount,
            t.description || ''
        ]);
        
        const csvContent = [headers, ...csvRows].map(e => e.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `expenses_${format(new Date(), 'yyyy-MM-dd')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('CSV Exported successfully');
    };

    const totalIncome = transactions.filter(t => t.type === 'Income').reduce((acc, t) => acc + parseFloat(t.amount), 0);
    const totalExpenses = transactions.filter(t => t.type === 'Expense').reduce((acc, t) => acc + parseFloat(t.amount), 0);
    const balance = totalIncome - totalExpenses;

    const chartData = [
        { name: 'Income', amount: totalIncome, color: '#10b981' },
        { name: 'Expenses', amount: totalExpenses, color: '#ef4444' }
    ];

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Expense Tracker</h1>
                    <p className="text-muted">Master your money, master your life.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-ghost" onClick={() => setShowCategoryModal(true)} style={{ border: '1px solid var(--border)' }}>
                        Manage Categories
                    </button>
                    <button className="btn btn-ghost" onClick={() => exportExpensesCSV()} style={{ border: '1px solid var(--border)' }}>
                        Export CSV
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={20} /> Add Transaction
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-card" style={{ borderLeft: '4px solid #10b981' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>Total Income</p>
                        <ArrowUpCircle color="#10b981" size={20} />
                    </div>
                    <h2 style={{ fontSize: '1.75rem', marginTop: '0.5rem', color: '#10b981' }}>₹{totalIncome.toFixed(2)}</h2>
                </div>
                <div className="glass-card" style={{ borderLeft: '4px solid #ef4444' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>Total Expenses</p>
                        <ArrowDownCircle color="#ef4444" size={20} />
                    </div>
                    <h2 style={{ fontSize: '1.75rem', marginTop: '0.5rem', color: '#ef4444' }}>₹{totalExpenses.toFixed(2)}</h2>
                </div>
                <div className="glass-card" style={{ borderLeft: '4px solid var(--primary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <p className="text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>Current Balance</p>
                        <DollarSign color="var(--primary)" size={20} />
                    </div>
                    <h2 style={{ fontSize: '1.75rem', marginTop: '0.5rem', color: 'var(--text)' }}>₹{balance.toFixed(2)}</h2>
                </div>
            </div>

            {/* Budget Progress Bar */}
            {user?.monthly_budget > 0 && (
                <div className="glass" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h4 style={{ margin: 0 }}>Monthly Budget Progress</h4>
                        <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                            ₹{totalMonthlyExpenses.toFixed(2)} / ₹{parseFloat(user.monthly_budget).toFixed(2)}
                        </span>
                    </div>
                    <div style={{ width: '100%', height: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', overflow: 'hidden' }}>
                        <div style={{ 
                            width: `${Math.min((totalMonthlyExpenses / user.monthly_budget) * 100, 100)}%`, 
                            height: '100%', 
                            background: (totalMonthlyExpenses / user.monthly_budget) > 0.9 ? '#ef4444' : 'var(--primary)',
                            transition: 'width 0.5s ease-in-out'
                        }}></div>
                    </div>
                    <p className="text-muted" style={{ fontSize: '0.75rem', marginTop: '0.75rem' }}>
                        {(totalMonthlyExpenses / user.monthly_budget) > 1 
                            ? "⚠️ You have exceeded your monthly budget!" 
                            : `You have ₹${(user.monthly_budget - totalMonthlyExpenses).toFixed(2)} remaining for this month.`}
                    </p>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>
                <div className="glass" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ margin: 0 }}>Recent Transactions</h3>
                        <div style={{ position: 'relative', width: '200px' }}>
                            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input 
                                type="text" 
                                placeholder="Search..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ padding: '0.4rem 2rem 0.4rem 2rem', fontSize: '0.875rem', width: '100%', outline: 'none' }} 
                            />
                            {searchTerm && (
                                <button onClick={() => setSearchTerm('')} className="btn btn-ghost" style={{ position: 'absolute', right: '5px', top: '50%', transform: 'translateY(-50%)', padding: '0.25rem' }}>
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {loading ? (
                            [1, 2, 3, 4].map(i => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px' }}>
                                    <Skeleton width="40px" height="40px" borderRadius="10px" />
                                    <div style={{ flex: 1 }}>
                                        <Skeleton width="150px" height="18px" style={{ marginBottom: '0.5rem' }} />
                                        <Skeleton width="100px" height="12px" />
                                    </div>
                                    <Skeleton width="60px" height="20px" />
                                </div>
                            ))
                        ) : transactions.length === 0 ? (
                            <p className="text-muted">No transactions match your search.</p>
                        ) : transactions.map(t => (
                            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px' }}>
                                <div style={{ 
                                    width: '40px', 
                                    height: '40px', 
                                    borderRadius: '10px', 
                                    background: t.type === 'Income' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center',
                                    color: t.type === 'Income' ? '#10b981' : '#ef4444'
                                }}>
                                    {t.type === 'Income' ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ margin: 0, fontSize: '1rem' }}>{t.description || t.category_name}</h4>
                                    <p className="text-muted" style={{ margin: 0, fontSize: '0.75rem' }}>{t.category_name} • {t.transaction_date}</p>
                                </div>
                                <div style={{ textAlign: 'right', marginRight: '1rem' }}>
                                    <p style={{ margin: 0, fontWeight: 700, color: t.type === 'Income' ? '#10b981' : '#ef4444' }}>
                                        {t.type === 'Income' ? '+' : '-'}₹{parseFloat(t.amount).toFixed(2)}
                                    </p>
                                </div>
                                <button className="btn btn-ghost" onClick={() => handleDelete(t.id)} style={{ color: '#ef4444', padding: '0.25rem' }}>
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="glass-card" style={{ height: 'fit-content' }}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><PieIcon size={20} /> Spending Analysis</h3>
                    <div style={{ height: '250px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px' }}>
                        <p style={{ fontSize: '0.875rem', margin: 0 }} className="text-muted">
                            You've spent <span style={{ color: '#ef4444', fontWeight: 700 }}>₹{totalExpenses.toFixed(2)}</span> this month. 
                            {balance > 0 ? " You're in a healthy surplus!" : " Consider reviewing your expenses."}
                        </p>
                    </div>
                </div>
            </div>

            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
                    <div className="glass" style={{ width: '100%', maxWidth: '450px', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Add Transaction</h2>
                        <form onSubmit={handleAddTransaction} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="button" onClick={() => setNewTransaction({...newTransaction, type: 'Expense'})} className={`btn ${newTransaction.type === 'Expense' ? 'btn-primary' : 'btn-ghost'}`} style={{ flex: 1, background: newTransaction.type === 'Expense' ? '#ef4444' : 'transparent' }}>Expense</button>
                                <button type="button" onClick={() => setNewTransaction({...newTransaction, type: 'Income'})} className={`btn ${newTransaction.type === 'Income' ? 'btn-primary' : 'btn-ghost'}`} style={{ flex: 1, background: newTransaction.type === 'Income' ? '#10b981' : 'transparent' }}>Income</button>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Amount (₹)</label>
                                <input 
                                    type="number" 
                                    step="0.01"
                                    value={newTransaction.amount} 
                                    onChange={(e) => setNewTransaction({...newTransaction, amount: e.target.value})}
                                    placeholder="0.00"
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Category</label>
                                <select 
                                    value={newTransaction.category_id} 
                                    onChange={(e) => setNewTransaction({...newTransaction, category_id: e.target.value})}
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {categories.filter(c => c.type.toLowerCase() === newTransaction.type.toLowerCase()).map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Date</label>
                                <input 
                                    type="date" 
                                    value={newTransaction.transaction_date} 
                                    onChange={(e) => setNewTransaction({...newTransaction, transaction_date: e.target.value})}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Description (Optional)</label>
                                <input 
                                    type="text" 
                                    value={newTransaction.description} 
                                    onChange={(e) => setNewTransaction({...newTransaction, description: e.target.value})}
                                    placeholder="e.g. Grocery shopping"
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Add</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {showCategoryModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 101, backdropFilter: 'blur(4px)' }}>
                    <div className="glass" style={{ width: '100%', maxWidth: '500px', padding: '2rem', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0 }}>Manage Categories</h2>
                            <button className="btn btn-ghost" onClick={() => setShowCategoryModal(false)}><X size={20} /></button>
                        </div>

                        <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
                            <input 
                                type="text" 
                                placeholder="New category name..." 
                                value={categoryFormData.name}
                                onChange={(e) => setCategoryFormData({...categoryFormData, name: e.target.value})}
                                required
                                style={{ flex: 1 }}
                            />
                            <select 
                                value={categoryFormData.type}
                                onChange={(e) => setCategoryFormData({...categoryFormData, type: e.target.value})}
                                style={{ width: '120px' }}
                            >
                                <option value="Expense">Expense</option>
                                <option value="Income">Income</option>
                            </select>
                            <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}><Plus size={20} /></button>
                        </form>

                        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <h4 className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Your Categories</h4>
                            {categories.map(cat => (
                                <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                                    <div>
                                        <span style={{ fontSize: '0.9rem' }}>{cat.name}</span>
                                        <span style={{ fontSize: '0.7rem', marginLeft: '0.5rem', padding: '2px 6px', borderRadius: '4px', background: cat.type === 'expense' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: cat.type === 'expense' ? '#ef4444' : '#10b981' }}>{cat.type}</span>
                                    </div>
                                    {cat.user_id && (
                                        <button className="btn btn-ghost" onClick={() => handleDeleteCategory(cat.id)} style={{ color: '#ef4444', padding: '0.25rem' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Expenses;
