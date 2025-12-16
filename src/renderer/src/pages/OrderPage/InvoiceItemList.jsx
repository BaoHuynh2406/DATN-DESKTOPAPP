import React, { useEffect, useState } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CartItem from './CartItem';
import { useDispatch, useSelector } from 'react-redux';
import {
    handleIncreaseItem,
    handleDecreaseItem,
    handleDeleteItem,
    handleUpdateQuantity,
    updateInvoiceItemAsync,
    deleteInvoiceItemAsync,
} from '@/redux/HoaDon/HoaDonSlice';

function InvoiceItemList() {
    const dispatch = useDispatch();
    const { data, selectIndex } = useSelector((state) => state.HoaDon);
    const [totalPrice, setTotalPrice] = useState(0);

    // Tính tổng tiền cho hóa đơn hiện tại
    const calculateTotalPrice = () => {
        const listItem = data[selectIndex]?.listItem || [];
        const total = listItem.reduce(
            (acc, item) => acc + item.quantity * (item.unitPrice * (1 - (item.discountRate || 0))),
            0,
        );
        return total;
    };

    //Tính tổng số sản phẩm
    const calculateTotalQuantity = () => {
        const listItem = data[selectIndex]?.listItem || [];
        const total = listItem.reduce((acc, item) => acc + item.quantity, 0);
        return total;
    };

    // Hàm tăng số lượng sản phẩm
    const handleIncrease = (index, invoiceItemId) => {
        const invoiceId = data[selectIndex]?.invoiceId; // Lấy invoiceId từ hóa đơn hiện tại
        dispatch(handleIncreaseItem({ index, invoiceItemId }));

        const item = data[selectIndex]?.listItem.find((item) => item.invoiceItemId === invoiceItemId);
        if (item) {
            const newQuantity = item.quantity + 1;
            const newTotal = newQuantity * item.unitPrice;
            dispatch(handleUpdateQuantity({ index, invoiceItemId, quantity: newQuantity, total: newTotal }));
            // Gọi API để cập nhật số lượng
            dispatch(updateInvoiceItemAsync({ index, invoiceId, invoiceItemId, quantity: newQuantity }));
        }
    };

    // Hàm giảm số lượng sản phẩm
    const handleDecrease = (index, invoiceItemId) => {
        const invoiceId = data[selectIndex]?.invoiceId; // Lấy invoiceId từ hóa đơn hiện tại
        dispatch(handleDecreaseItem({ index, invoiceItemId }));

        const item = data[selectIndex]?.listItem.find((item) => item.invoiceItemId === invoiceItemId);
        if (item && item.quantity > 1) {
            const newQuantity = item.quantity - 1;
            const newTotal = newQuantity * item.unitPrice;
            dispatch(handleUpdateQuantity({ index, invoiceItemId, quantity: newQuantity, total: newTotal }));
            // Gọi API để cập nhật số lượng
            dispatch(updateInvoiceItemAsync({ index, invoiceId, invoiceItemId, quantity: newQuantity }));
        }
    };

    // Hàm xóa sản phẩm
    const handleDelete = (index, invoiceItemId) => {
        const invoiceId = data[selectIndex]?.invoiceId; // Lấy invoiceId từ hóa đơn hiện tại
        dispatch(handleDeleteItem({ index, invoiceItemId }));
        // Gọi API để xóa sản phẩm
        dispatch(deleteInvoiceItemAsync({ index, invoiceItemId, invoiceId })); // Thêm invoiceId vào đây nếu cần
    };

    // Hàm thay đổi số lượng
    const handleQuantityChange = (index, invoiceItemId, newQuantity) => {
        const item = data[index]?.listItem.find((item) => item.invoiceItemId === invoiceItemId);
        if (item) {
            const newTotal = newQuantity * item.unitPrice;
            dispatch(handleUpdateQuantity({ index, invoiceItemId, quantity: newQuantity, total: newTotal }));
            // Lấy invoiceId từ dữ liệu
            const invoiceId = data[selectIndex]?.invoiceId; // Đảm bảo rằng invoiceId là hợp lệ
            if (invoiceId) {
                dispatch(updateInvoiceItemAsync({ index, invoiceId, invoiceItemId, quantity: newQuantity }));
            } else {
                console.error('invoiceId is missing');
            }
        }
    };

    // Tính toán tổng giá mỗi khi dữ liệu hoặc chỉ số chọn thay đổi
    useEffect(() => {
        const total = calculateTotalPrice();
        setTotalPrice(total);
    }, [data, selectIndex]);

    return (
        <Box
            sx={{
                backgroundColor: '#EDEEF1',
                position: 'relative',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            {/* Danh sách sản phẩm */}
            <Box
                sx={{
                    overflowY: 'auto',
                    padding: 1,
                    flex: 1,
                    maxHeight: '75vh',
                }}
            >
                {data[selectIndex]?.listItem
                    ?.slice()
                    .reverse()
                    .map((item, index) => (
                        <CartItem
                            key={item.invoiceItemId}
                            item={item}
                            isFirst={index === 0}
                            onIncrease={() => handleIncrease(selectIndex, item.invoiceItemId)}
                            onDecrease={() => handleDecrease(selectIndex, item.invoiceItemId)}
                            onDelete={() => handleDelete(selectIndex, item.invoiceItemId)}
                            stt={data[selectIndex]?.listItem.length - index}
                            onQuantityChange={(newQuantity) =>
                                handleQuantityChange(selectIndex, item.invoiceItemId, newQuantity)
                            }
                        />
                    ))}
            </Box>

            {/* Ghi chú đơn hàng và tổng tiền */}
            <Box
                sx={{
                    backgroundColor: 'white',
                    padding: 2,
                    borderRadius: '15px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    boxShadow: 'rgba(0, 0, 0, 0.02) 0px 1px 3px 0px, rgba(27, 31, 35, 0.15) 0px 0px 0px 1px',
                    mt: 'auto',
                    mb: 1,
                    ml: 1,
                }}
            >
                <Box display="flex" alignItems="center">
                    <IconButton>
                        <EditIcon />
                    </IconButton>
                    <Typography variant="body2">Mã HD: {data[selectIndex]?.invoiceId}</Typography>
                </Box>
                <Typography variant="body2">
                    Tổng số sản phẩm: {calculateTotalQuantity().toLocaleString() || 0}
                </Typography>
                <Typography fontWeight="bold" color="primary">
                    {totalPrice?.toLocaleString()} VNĐ
                </Typography>
            </Box>
        </Box>
    );
}

export default InvoiceItemList;
