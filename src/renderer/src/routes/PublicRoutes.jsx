import { redirect } from 'react-router-dom';
import { lazy } from 'react';
import { BlankLayout, DefaultLayout } from '@/Layout';

const publicRouter = [
    {
        path: '/',
        loader: () => redirect('/login'),
    },
    {
        path: '/login',
        element: lazy(() => import('@/pages/SignIn')),
        layout: BlankLayout,
    },
    {
        path: '/error-code-500',
        element: lazy(() => import('@/pages/ErrorCode500')),
        layout: BlankLayout,
    },
    {
        path: '/403',
        element: lazy(() => import('@/pages/ErrorCode500/ErrorCode403.jsx')),
        layout: BlankLayout,
    },
    {
        path: '*',
        loader: () => redirect('/login'),
    },
];

export default publicRouter;
