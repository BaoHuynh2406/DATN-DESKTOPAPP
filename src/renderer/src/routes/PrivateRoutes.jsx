import { lazy } from 'react';
import { BlankLayout, DefaultLayout, OrderLayout } from '@/Layout';
import { redirect } from 'react-router-dom';

const privateRouter = [
    {
        path: '/order',
        element: lazy(() => import('@/pages/OrderPage')),
        layout: OrderLayout,
    },
    {
        path: '/thong-ke',
        element: lazy(() => import('@/pages/ThongKe')),
        layout: DefaultLayout,
    },
    {
        path: '/InvoiceHistory',
        element: lazy(() => import('@/pages/InvoiceHistory')),
        layout: DefaultLayout,
    },
];

export default privateRouter;
