import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { axiosSecure, axiosPublic } from '@/config/axiosInstance';

// Initial state
const initialState = {
    loading: false,
    data: null,
    error: null,
};

// END POINT GET USER CURRENT STATE
export const fetchUserCurrent = createAsyncThunk('userCurrent/fetchUserCurrent', async () => {
    const response = await axiosSecure.get('/api/user/my-info').catch(function (err) {
        throw new Error(err);
    });

    return response.data.data;
});

// END POINT LOGIN
export const postUserLogin = createAsyncThunk('userCurrent/login', async (user, { dispatch }) => {
    try {
        const response = await axiosPublic.post('/api-public/auth/login', user);
        if (response.data.data && response.data.data.token) {
            localStorage.setItem('token', response.data.data.token);
            const fetchResult = await dispatch(fetchUserCurrent()).unwrap();
            return fetchResult;
        } else {
            throw new Error('Login failed: Invalid response data');
        }
    } catch (error) {
        localStorage.removeItem('token');
        return false;
    }
});

// LOG OUT
export const postUserLogout = createAsyncThunk('userCurrent/logout', async (_, { rejectWithValue }) => {
    try {
        // Lấy token từ localStorage
        const token = localStorage.getItem('token');

        if (!token) {
            throw new Error('No token found');
        }

        // Gửi token trong request body
        await axiosSecure.post('/api-public/auth/logout', { token });

        // Xóa token khỏi localStorage
        localStorage.removeItem('token');

        // Trả về trạng thái thành công
        return 'User logged out successfully';
    } catch (error) {
        return rejectWithValue(error.response?.data?.message || 'Logout failed');
    }
});

export const sendResetPasswordCode = createAsyncThunk(
    'userCurrent/sendResetPasswordCode',
    async (email, { rejectWithValue }) => {
        try {
            const response = await axiosPublic.post('/api-public/auth/send-otp', { email });
            return response?.data?.message || 'Mã OTP đã được gửi';
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Không thể gửi mã OTP');
        }
    },
);

export const resetPassword = createAsyncThunk('userCurrent/resetPassword', async (data, { rejectWithValue }) => {
    try {
        const response = await axiosPublic.post('/api-public/auth/verify-otp', data);
        return response?.data?.message || 'Reset mật khẩu thành công';
    } catch (error) {
        return rejectWithValue(error.response?.data?.message || 'Không thể reset mật khẩu');
    }
});

// Create the slice
const userCurrentSlice = createSlice({
    name: 'userCurrent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch User Current
            .addCase(fetchUserCurrent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchUserCurrent.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchUserCurrent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.data = null;
            })

            // User Login
            .addCase(postUserLogin.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(postUserLogin.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(postUserLogin.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            // Gửi mã xác nhận
            .addCase(sendResetPasswordCode.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(sendResetPasswordCode.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload; // Lưu message hoặc trạng thái xác nhận
            })
            .addCase(sendResetPasswordCode.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Đặt lại mật khẩu
            .addCase(resetPassword.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(resetPassword.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload; // Lưu trạng thái thành công
            })
            .addCase(resetPassword.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default userCurrentSlice.reducer;
