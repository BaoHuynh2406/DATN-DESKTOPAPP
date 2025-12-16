import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { axiosSecure } from '@/config/axiosInstance';

//Lấy hóa đơn by Id
export const fetchInvoiceAsync = createAsyncThunk(
    'payment/fetchInvoiceAsync',
    async ({ invoiceId }, { rejectWithValue }) => {
        try {
            const response = await axiosSecure.get(`/api/v1/invoice/get/${invoiceId}`);
            return response.data.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    },
);

//Thực hiện thanh toán với tiền mặt
export const hanldePaymentWithCash = createAsyncThunk(
    'payment/hanldePaymentWithCash',
    async (payment, { rejectWithValue }) => {
        try {
            console.log(payment);

            const response = await axiosSecure.post(`/api/v1/payment/handle-payment-cash`, payment);
            return response.data.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    },
);

const paymentSlice = createSlice({
    name: 'payment',
    initialState: {
        data: null,
        loading: false,
        error: null,
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchInvoiceAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchInvoiceAsync.fulfilled, (state, action) => {
                state.data = action.payload;
                state.loading = false;
            })
            .addCase(fetchInvoiceAsync.rejected, (state, action) => {
                state.error = action.payload;
                state.loading = false;
            })
            .addCase(hanldePaymentWithCash.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(hanldePaymentWithCash.fulfilled, (state, action) => {
                state.data = action.payload;
                state.loading = false;
            })
            .addCase(hanldePaymentWithCash.rejected, (state, action) => {
                state.error = action.payload;
                state.loading = false;
            });
    },
});

// Xuất các action và reducer
// export const { addProduct, removeProduct, updateProduct, restoreProduct, setError } = paymentSlice.actions;
export default paymentSlice.reducer;
