/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/set-state-in-effect */
import { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';
import API from '../services/api';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const { user, setUser } = useAuth();
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    // Sync theme with user profile if available
    useEffect(() => {
        if (user?.theme_preference && user.theme_preference !== theme) {
            setTheme(user.theme_preference);
        }
    }, [user?.id, theme, user?.theme_preference]);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = async () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        
        if (user) {
            try {
                const { data } = await API.put('/auth/profile', { theme_preference: newTheme });
                setUser({ ...user, ...data });
                localStorage.setItem('user', JSON.stringify({ ...user, ...data }));
            } catch (error) {
                console.error("Failed to sync theme to server", error);
            }
        }
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
