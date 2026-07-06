"use client";

import { createContext, useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const loadUser = async () => {
            const stored = localStorage.getItem('kmp_auth');
            if (stored) {
                try {
                    const parsed = JSON.parse(stored);
                    if (parsed.token) {
                        setToken(parsed.token);
                        const response = await axios.get('/me');
                        if (response.data.success) {
                            setUser(response.data.data);
                            localStorage.setItem('kmp_auth', JSON.stringify({ token: parsed.token, user: response.data.data }));
                        }
                    }
                } catch (error) {
                    console.error("Failed to load user info:", error);
                    logout(); // Token might be expired
                }
            }
            setIsLoading(false);
        };
        loadUser();
    }, []);

    const login = async (username, password) => {
        try {
            const response = await axios.post('/login', { username, password });
            if (response.data.success) {
                const { token: newToken, user: userData } = response.data.data;
                localStorage.setItem('kmp_auth', JSON.stringify({ token: newToken, user: userData }));
                setToken(newToken);
                setUser(userData);
                return { success: true };
            }
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed. Please try again.'
            };
        }
    };

    const logout = async () => {
        try {
            await axios.post('/logout');
        } catch (error) {
            console.error("Logout API error:", error);
        } finally {
            localStorage.removeItem('kmp_auth');
            setToken(null);
            setUser(null);
            router.push('/login');
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
