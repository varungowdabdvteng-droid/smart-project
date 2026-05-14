import { 
    format, 
    startOfMonth, 
    endOfMonth, 
    startOfWeek, 
    endOfWeek, 
    eachDayOfInterval, 
    isToday,
    subMonths,
    addMonths,
    isSameMonth
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

const HabitCalendar = ({ logs }) => {
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({
        start: startDate,
        end: endDate,
    });

    const isDayCompleted = (day) => {
        const dayStr = format(day, 'yyyy-MM-dd');
        return logs?.some(log => {
            const logDateStr = typeof log.log_date === 'string' 
                ? log.log_date.split('T')[0] 
                : format(new Date(log.log_date), 'yyyy-MM-dd');
            return logDateStr === dayStr;
        });
    };

    return (
        <div className="glass" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Completion History</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{format(currentMonth, 'MMMM yyyy')}</span>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <button 
                            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                            className="btn btn-ghost" 
                            style={{ padding: '0.25rem' }}
                        >
                            <ChevronLeft size={18} />
                        </button>
                        <button 
                            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                            className="btn btn-ghost" 
                            style={{ padding: '0.25rem' }}
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', paddingBottom: '0.5rem' }}>
                        {day}
                    </div>
                ))}

                {calendarDays.map(day => {
                    const completed = isDayCompleted(day);
                    const current = isSameMonth(day, monthStart);
                    const today = isToday(day);

                    return (
                        <div 
                            key={day.toString()} 
                            style={{ 
                                aspectRatio: '1', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                borderRadius: '8px',
                                fontSize: '0.875rem',
                                position: 'relative',
                                background: completed ? 'var(--primary)' : 'rgba(255,255,255,0.02)',
                                color: completed ? 'white' : (current ? 'var(--text)' : 'var(--text-muted)'),
                                border: today ? '1px solid var(--primary)' : '1px solid transparent',
                                opacity: current ? 1 : 0.3
                            }}
                        >
                            {format(day, 'd')}
                            {completed && <div style={{ position: 'absolute', bottom: '4px', width: '4px', height: '4px', background: 'white', borderRadius: '50%' }}></div>}
                        </div>
                    );
                })}
            </div>
            
            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '12px', height: '12px', background: 'var(--primary)', borderRadius: '3px' }}></div>
                    <span>Completed</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '12px', height: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', border: '1px solid var(--border)' }}></div>
                    <span>Pending</span>
                </div>
            </div>
        </div>
    );
};

export default HabitCalendar;
