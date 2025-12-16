import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [authStatus, setAuthStatus] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                setIsLoading(true);
                const result = await isAuthenticated();
                setAuthStatus(result);
                setIsLoading(false);
            } catch (e) {
                setIsLoading(false);
                navigate('/login');
            }
        };

        checkAuth();
    }, [isAuthenticated]);

    if (isLoading) {
        return <p></p>;
    }

    if (!authStatus) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;
