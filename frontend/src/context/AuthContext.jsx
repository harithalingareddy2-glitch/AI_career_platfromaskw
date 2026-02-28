import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedUserId = localStorage.getItem('userId');
        if (savedUserId) {
            fetchUser(savedUserId);
        } else {
            setLoading(false);
        }
    }, []);

    const fetchUser = async (userId) => {
        try {
            const response = await axios.get(`${API_URL}/profile/${userId}`);
            setUser(response.data);
        } catch (error) {
            console.error("Failed to fetch user:", error);
            localStorage.removeItem('userId');
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (name, goal) => {
        try {
            const response = await axios.post(`${API_URL}/users`, { name, goal });
            const { user_id } = response.data;
            localStorage.setItem('userId', user_id);
            await fetchUser(user_id);
            return true;
        } catch (error) {
            console.error("Login failed:", error);
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('userId');
        setUser(null);
    };

    const updateUserLevel = (data) => {
        // Data contains new level, score etc.
        if (user && data.new_level) {
            setUser(prev => ({
                ...prev,
                level: data.new_level,
                quiz_scores: [...(prev.quiz_scores || []), data.score]
            }));
        }
    }

    return (
        <AuthContext.Provider value={{ user, login, logout, fetchUser, updateUserLevel, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
