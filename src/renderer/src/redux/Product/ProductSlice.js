import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { axiosSecure } from '@/config/axiosInstance';

// Hàm tiện ích để trích xuất thông báo lỗi
const extractErrorMessage = (error) => {
    console.error('Error details:', error); // Log error for debugging
    return error.response?.data?.message || error.message || 'An unknown error occurred';
};

// Các Thunks cho sản phẩm

// Lấy tất cả sản phẩm chưa xóa
export const fetchProductsAvailableAsync = createAsyncThunk(
    'products/fetchProductsAvailableAsync',
    async ({ page, size }, { rejectWithValue }) => {
        try {
            const response = await axiosSecure.get('/api/v2/product/getAll-available-product', {
                params: {
                    page: page,
                    size: size,
                },
            });

            return response.data.data;
        } catch (error) {
            return rejectWithValue(extractErrorMessage(error));
        }
    },
);

// Lấy tất cả sản phẩm đã xóa
export const fetchProductsDeletedAsync = createAsyncThunk(
    'products/fetchProductsDeletedAsync',
    async ({ page, size }, { rejectWithValue }) => {
        try {
            const response = await axiosSecure.get('/api/v2/product/getAll-deleted-product', {
                params: {
                    page: page,
                    size: size,
                },
            });
            return response.data.data;
        } catch (error) {
            return rejectWithValue(extractErrorMessage(error));
        }
    },
);

// Tìm kiếm
export const seachProduct = createAsyncThunk(
    'products/seachProduct',
    async ({ keyword, page, size }, { rejectWithValue }) => {
        try {
            const response = await axiosSecure.get('/api/v2/product/search', {
                params: {
                    keyword: keyword,
                    page: page,
                    size: size,
                },
            });
            return response.data.data;
        } catch (error) {
            return rejectWithValue(extractErrorMessage(error));
        }
    },
);
// Lấy sản phẩm theo ID
export const fetchProductByIdAsync = createAsyncThunk(
    'products/fetchProductByIdAsync',
    async (productId, { rejectWithValue }) => {
        try {
            const response = await axiosSecure.get(`/api/product/${productId}`);
            return response.data.data;
        } catch (error) {
            return rejectWithValue(extractErrorMessage(error));
        }
    },
);

// Định nghĩa slice
const productSlice = createSlice({
    name: 'products',
    initialState: {
        data: [],
        currentData: null,
        loading: false,
        error: null,
    },
    extraReducers: (builder) => {
        builder
            // Xử lý khi lấy sản phẩm chưa bị xóa
            .addCase(fetchProductsAvailableAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProductsAvailableAsync.fulfilled, (state, action) => {
                state.data = action.payload;
                state.loading = false;
            })
            .addCase(fetchProductsAvailableAsync.rejected, (state, action) => {
                state.error = action.payload;
                state.loading = false;
            })

            // Xử lý khi lấy sản phẩm theo ID
            .addCase(fetchProductByIdAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProductByIdAsync.fulfilled, (state, action) => {
                state.currentData = action.payload;
                state.loading = false;
            })
            .addCase(fetchProductByIdAsync.rejected, (state, action) => {
                state.error = action.payload;
                state.loading = false;
            })
            //Tìm kiếm sản phẩm
            .addCase(seachProduct.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(seachProduct.fulfilled, (state, action) => {
                state.data = action.payload;
                state.loading = false;
            })
            .addCase(seachProduct.rejected, (state, action) => {
                state.data = [];
                state.loading = false;
            });
    },
});

// Xuất các action và reducer
export default productSlice.reducer;
