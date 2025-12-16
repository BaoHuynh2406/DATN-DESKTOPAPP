import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { axiosSecure } from '@/config/axiosInstance';
import { Notyf } from 'notyf';
import 'notyf/notyf.min.css';

const notyf = new Notyf({
    position: {
        x: 'right',
        y: 'bottom',
    },
    dismissible: true,
});

// Thunk để lấy tất cả hóa đơn cho người dùng hiện tại
export const getAllInvoiceForUserCurrent = createAsyncThunk(
    'HoaDon/getAllInvoiceForUserCurrent',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axiosSecure.get(`/api/v1/invoice/getPendingListInvoice`);

            return response.data.data; // trả về danh sách hóa đơn
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    },
);
export const creatNewInvoiceAsync = createAsyncThunk(
    'HoaDon/creatNewInvoiceAsync',
    async (_, { getState, dispatch, rejectWithValue }) => {
        try {
            const state = getState();
            const userIdToUse = state.UserCurrent.data?.userId;

            const sttArray = state.HoaDon.data.map((tab) => tab.stt);

            // Kiểm tra xem mảng stt có giá trị không, sau đó tìm giá trị lớn nhất
            const newStt = sttArray.length ? Math.max(...sttArray) + 1 : 1;

            dispatch(
                addHoaDon({
                    userId: userIdToUse,
                    customerId: 1000,
                    stt: newStt,
                }),
            );
            //api thêm hóa đơn
            const response = await axiosSecure.post(`api/v1/invoice/create`, {
                userId: userIdToUse,
                customerId: 1000,
            });

            return { ...response.data.data, stt: newStt };
        } catch (error) {
            const state = getState();
            dispatch(removeHoaDon(state.HoaDon.data.length - 1));
            notyf.error('Không thể tạo hóa đơn');
            return rejectWithValue(error.response?.data);
        }
    },
);

export const cancelInvoiceAsync = createAsyncThunk(
    'HoaDon/cancelInvoice',
    async (index, { getState, dispatch, rejectWithValue }) => {
        try {
            const state = getState();
            const invoiceId = state.HoaDon.data[index].invoiceId;
            dispatch(removeHoaDon(index));
            //api xóa hóa đơn
            const response = await axiosSecure.delete(`/api/v1/invoice/cancel-invoice/${invoiceId}`);
            return response.data;
        } catch {
            notyf.error('Không thể hủy hóa đơn');
            dispatch(getAllInvoiceForUserCurrent());
            return rejectWithValue(error.response.data);
        }
    },
);

// Api cho việc tăng giảm SL của sản phẩm trong hóa đơn
export const updateInvoiceItemAsync = createAsyncThunk(
    'hoaDon/updateInvoiceItem',
    async ({ index, invoiceItemId, quantity }, { getState, rejectWithValue }) => {
        try {
            const state = getState();
            const invoiceId = state.HoaDon.data[index].invoiceId; // Lấy invoiceId từ hóa đơn hiện tại

            // Gọi API với các tham số trong query string
            const response = await axiosSecure.post(`/api/v1/invoice/update-quantity`, null, {
                params: {
                    invoiceId,
                    invoiceItemId,
                    quantity,
                },
            });
            return { index, invoiceItemId, quantity };
        } catch (error) {
            notyf.error('Cập nhật số lượng thất bại');
            return rejectWithValue(error.response.data);
        }
    },
);

//API thêm sản phẩm vào hóa đơn
export const addItemToInvoiceAsync = createAsyncThunk(
    'hoaDon/addItemToInvoiceAsync',
    async ({ invoiceId, productId, discountRate }, { dispatch, rejectWithValue }) => {
        try {
            const response = await axiosSecure.post(`/api/v1/invoice/add-new-item`, {
                invoiceId,
                productId,
            });
            dispatch(handleAddItemToInvoice(response.data?.data, discountRate));
            return response.data?.data;
        } catch (error) {
            notyf.error('Thêm sản phẩm thất bại');
            return rejectWithValue(error.response.data);
        }
    },
);

// Api cho việc xóa sản phẩm trong hóa đơn
export const deleteInvoiceItemAsync = createAsyncThunk(
    'HoaDon/deleteInvoiceItem',
    async ({ index, invoiceItemId }, { getState, rejectWithValue }) => {
        try {
            const state = getState();
            const invoiceId = state.HoaDon.data[index].invoiceId; // Lấy invoiceId từ hóa đơn hiện tại
            const response = await axiosSecure.delete(`/api/v1/invoice/remove-item`, {
                params: {
                    invoiceId: invoiceId,
                    invoiceItemId: invoiceItemId,
                },
            });
            return { index, invoiceItemId }; // Trả về thông tin đã xóa
        } catch (error) {
            notyf.error('Xóa sản phẩm thất bại');
            return rejectWithValue(error.response.data);
        }
    },
);

//API cập nhật khách hàng cho hóa đơn
export const updateCustomerInvoiceAsync = createAsyncThunk(
    'hoaDon/updateCustomerInvoice',
    async ({ invoiceId, customerId }, { dispatch, rejectWithValue }) => {
        try {
            const response = await axiosSecure.put(`/api/v1/invoice/update-custom-invoice`, {
                invoiceId,
                customerId,
            });
            return { invoiceId: invoiceId, customerId: customerId };
        } catch (error) {
            notyf.error('Cập nhật khách hàng thất bại');
            return rejectWithValue(error.response.data);
        }
    },
);

//API đổi điểm
export const exchangePoints = createAsyncThunk(
    'hoaDon/exchangePoints',
    async ({ invoiceId, customerId }, { dispatch, rejectWithValue }) => {
        try {
            const response = await axiosSecure.put(`/api/v1/invoice/exchange-points`, {
                invoiceId,
                customerId,
            });
            return { invoiceId: invoiceId, customerId: customerId };
        } catch (error) {
            notyf.error(error.response.data);
            return rejectWithValue(error.response.data);
        }
    },
);

// Slice cho hóa đơn
const hoaDonSlice = createSlice({
    name: 'hoaDonSlice',
    initialState: {
        data: [], // Danh sách hóa đơn
        loading: null, // Trạng thái tải
        error: null, // Lỗi nếu có
        selectIndex: 0, // Chỉ số hóa đơn được chọn
    },
    reducers: {
        addHoaDon(state, action) {
            const { userId, customerId, stt } = action.payload;

            const newTab = {
                invoiceId: null,
                stt: stt,
                customerId: customerId || 1000,
                userId: userId || 100000,
                totalTax: 0,
                totalAmount: 0,
                totalPayment: 0,
                status: 'PENDING',
                listItem: [],
            };
            state.data.push(newTab);
        },
        selectHoaDon(state, action) {
            const selectedIndex = action.payload;
            if (selectedIndex > 3) {
                const selectedTab = state.data[selectedIndex];
                state.data = [selectedTab, ...state.data.filter((_, i) => i !== selectedIndex)];
                state.selectIndex = 0;
            } else {
                state.selectIndex = selectedIndex;
            }
        },
        removeHoaDon(state, action) {
            const index = action.payload;
            state.data = state.data.filter((_, i) => i !== index);
            if (state.selectIndex >= state.data.length) {
                state.selectIndex = Math.max(state.data.length - 1, 0);
            }
        },
        removeInvoiceByIdAndShiftSelectIndex: (state, action) => {
            const invoiceId = action.payload;
            const indexToRemove = state.data.findIndex((invoice) => invoice.invoiceId === invoiceId);

            if (indexToRemove !== -1) {
                // Xóa hóa đơn tại index tìm được
                state.data.splice(indexToRemove, 1);

                // Cập nhật selectIndex
                if (state.data.length === 0) {
                    state.selectIndex = 0;
                } else {
                    // Di chuyển selectIndex về hóa đơn liền kề
                    state.selectIndex = Math.min(indexToRemove, state.data.length - 1);
                }
            }
        },
        handleIncreaseItem(state, action) {
            const { index, invoiceItemId } = action.payload;

            const selectedInvoice = state.data[index];
            const selectedProduct = selectedInvoice.listItem.find((item) => item.invoiceItemId === invoiceItemId);

            if (selectedProduct) {
                selectedProduct.quantity += 1;
                selectedProduct.total = selectedProduct.unitPrice * selectedProduct.quantity; // Tính tổng
            }
        },
        handleDecreaseItem(state, action) {
            const { index, invoiceItemId } = action.payload;
            const selectedInvoice = state.data[index];
            const selectedProduct = selectedInvoice.listItem.find((item) => item.invoiceItemId === invoiceItemId);

            if (selectedProduct && selectedProduct.quantity > 1) {
                selectedProduct.quantity -= 1;
                selectedProduct.total = selectedProduct.unitPrice * selectedProduct.quantity; // Tính tổng
            }
        },
        handleDeleteItem(state, action) {
            const { index, invoiceItemId } = action.payload;
            const selectedInvoice = state.data[index];
            selectedInvoice.listItem = selectedInvoice.listItem.filter((item) => item.invoiceItemId !== invoiceItemId);
        },
        handleAddItemToInvoice(state, action) {
            const { invoiceItemId, productId, productName, quantity, taxRate, unitPrice, discountRate } =
                action.payload;
            const selectedInvoiceIndex = state.selectIndex;
            const selectedInvoice = state.data[selectedInvoiceIndex];

            // Kiểm tra xem sản phẩm đã tồn tại trong hóa đơn chưa
            const existingProduct = selectedInvoice.listItem.find((item) => item.productId === productId);

            if (existingProduct) {
                // Nếu đã có sản phẩm, tăng số lượng
                existingProduct.quantity = quantity;
            } else {
                // Nếu chưa có, thêm sản phẩm mới vào hóa đơn
                const newItem = {
                    invoiceItemId,
                    productId,
                    productName,
                    quantity,
                    taxRate,
                    unitPrice,
                    discountRate,
                };
                selectedInvoice.listItem.push(newItem);
            }
        },
        handleUpdateQuantity(state, action) {
            const { index, invoiceItemId, quantity } = action.payload;
            const selectedInvoice = state.data[index];
            const selectedProduct = selectedInvoice.listItem.find((item) => item.invoiceItemId === invoiceItemId);

            if (selectedProduct) {
                selectedProduct.quantity = quantity;
                selectedProduct.total = selectedProduct.unitPrice * quantity; // Tính tổng
            }
        },
    },
    extraReducers: (builder) => {
        builder.addCase(getAllInvoiceForUserCurrent.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(getAllInvoiceForUserCurrent.fulfilled, (state, action) => {
            state.loading = false;
            const response = action.payload;

            //Bổ sung trường STT
            state.data = response.map((item, index) => ({
                ...item,
                stt: index + 1,
            }));
        });
        builder.addCase(getAllInvoiceForUserCurrent.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        //Them moi
        builder.addCase(creatNewInvoiceAsync.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(creatNewInvoiceAsync.fulfilled, (state, action) => {
            state.loading = false;
            const response = action.payload;
            const stt = response.stt;

            // Chỉnh sửa data với item có stt là stt, cập nhật invoiceId
            state.data = state.data.map((item) => {
                if (item.stt === stt) {
                    return {
                        ...item,
                        invoiceId: response.invoiceId,
                    };
                }
                return item;
            });
        });

        builder.addCase(creatNewInvoiceAsync.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });
        //Xoa hoa don
        builder.addCase(cancelInvoiceAsync.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(cancelInvoiceAsync.fulfilled, (state, action) => {
            state.loading = false;
        });
        builder.addCase(cancelInvoiceAsync.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        // Cập nhật số lượng
        builder.addCase(updateInvoiceItemAsync.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(updateInvoiceItemAsync.fulfilled, (state, action) => {
            state.loading = false;
            const { index, invoiceItemId, quantity } = action.payload;
            state.data[index].listItem = state.data[index].listItem.map((item) => {
                if (item.invoiceItemId === invoiceItemId) {
                    return {
                        ...item,
                        quantity,
                    };
                }
                return item;
            });
        });
        builder.addCase(updateInvoiceItemAsync.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });
        // Thêm sản phẩm vào hóa đơn
        builder.addCase(addItemToInvoiceAsync.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(addItemToInvoiceAsync.fulfilled, (state) => {
            state.loading = false;
        });
        builder.addCase(addItemToInvoiceAsync.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        // Xóa sản phẩm trong hóa đơn
        builder.addCase(deleteInvoiceItemAsync.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(deleteInvoiceItemAsync.fulfilled, (state, action) => {
            state.loading = false;
            const { index, invoiceItemId } = action.payload;
            state.data[index].listItem = state.data[index].listItem.filter(
                (item) => item.invoiceItemId !== invoiceItemId,
            );
        });
        builder.addCase(deleteInvoiceItemAsync.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        // Cập nhật khách hàng
        builder.addCase(updateCustomerInvoiceAsync.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(updateCustomerInvoiceAsync.fulfilled, (state, action) => {
            state.loading = false;
            const { invoiceId, customerId } = action.payload;
            // Tìm và cập nhật hóa đơn dựa trên invoiceId
            const invoiceToUpdate = state.data.find((invoice) => invoice.invoiceId === invoiceId);
            if (invoiceToUpdate) {
                invoiceToUpdate.customerId = customerId;
            }
        });
        builder.addCase(updateCustomerInvoiceAsync.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        // Đổi điểm
        builder.addCase(exchangePoints.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(exchangePoints.fulfilled, (state, action) => {
            state.loading = false;
            notyf.success('Đổi điểm thành công!');
        });
        builder.addCase(exchangePoints.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });
    },
});

// Xuất các action và reducer
export const {
    addHoaDon,
    selectHoaDon,
    removeHoaDon,
    handleIncreaseItem,
    handleDecreaseItem,
    handleDeleteItem,
    handleUpdateQuantity,
    handleAddItemToInvoice,
    removeInvoiceByIdAndShiftSelectIndex,
} = hoaDonSlice.actions;
export default hoaDonSlice.reducer;
