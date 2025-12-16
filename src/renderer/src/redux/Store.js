import { thunk } from 'redux-thunk';
import { configureStore } from '@reduxjs/toolkit';
import HoaDon from './HoaDon/HoaDonSlice';
import UserCurrent from './UserCurrent';
import Product from './Product/ProductSlice'
import Paymnet from './Payment/PaymentSlice';
import InvoiceHistory from './HoaDon/invoiceSlice';
export const store = configureStore({
    reducer: {
        UserCurrent: UserCurrent,
        HoaDon: HoaDon,
        Products: Product,
        Paymnet: Paymnet,
        InvoiceHistory: InvoiceHistory,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(thunk),
});
