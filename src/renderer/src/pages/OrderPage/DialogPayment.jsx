import React, { useEffect } from 'react';
import {
    Button,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Slide,
    Divider,
    Grid,
    TextField,
    Box,
} from '@mui/material';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import { fetchInvoiceAsync, hanldePaymentWithCash } from '@/redux/Payment/PaymentSlice';
import { removeInvoiceByIdAndShiftSelectIndex } from '@/redux/HoaDon/HoaDonSlice';

import 'notyf/notyf.min.css';
import { Notyf } from 'notyf';
import Swal from 'sweetalert2';

const notyf = new Notyf({
    position: {
        x: 'right',
        y: 'top',
    },
    dismissible: true,
});

const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

function DialogPayment({ open, handleClose, alignment, invoiceId }) {
    if (alignment == 'credit') alignment = 'cash';

    const { data } = useSelector((state) => state.Paymnet);

    const allInvoices = useSelector((state) => state.HoaDon.data);

    const dispatch = useDispatch();

    useEffect(() => {
        if (!invoiceId) {
            open = false;
            return;
        }
        dispatch(fetchInvoiceAsync({ invoiceId }));
    }, [dispatch]);

    const alignmentText = (alignment) => {
        switch (alignment) {
            case 'cash':
                return 'Tiền mặt';
            case 'credit':
                return 'Thẻ tín dụng';
            case 'bank':
                return 'Chuyển khoản';
            default:
                return 'Không xác định';
        }
    };

    // Các mệnh giá tiền mặt mẫu để người dùng chọn nhanh
    const denominations = [10000, 20000, 30000, 50000, 80000, 100000, 200000, 500000, 1000000];
    const [amountGiven, setAmountGiven] = React.useState(0);
    const [total, setTotal] = React.useState(data.finalTotal);

    // Tính toán tiền thừa
    const calculateChange = () => amountGiven - (total - data.totalPayment);

    //submit
    const handleSubmit = async () => {
        try {
            // Thanh toán
            if (alignment == 'cash') {
                if (calculateChange() < 0) {
                    notyf.error('Số tiền thanh toán phải lớn hơn số tiền thừa!');
                    return;
                }
            }

            //Call API
            await dispatch(
                hanldePaymentWithCash({
                    amount: alignment == 'cash' ? amountGiven : data.finalTotal,
                    invoiceId: invoiceId,
                    paymentMethodId: 'CASH',
                }),
            ).unwrap();

            handleClose();

            await Swal.fire({
                title: 'Thanh toán thành công!',
                text: 'Hóa đơn đã được thanh toán',
                icon: 'success',
            });

            // Xóa hóa đơn và chuyển index của hóa đơn đã thanh toán
            dispatch(removeInvoiceByIdAndShiftSelectIndex(invoiceId));
        } catch (e) {
            notyf.error(e.message);
        }
    };

    return (
        <Dialog
            open={open}
            fullWidth
            maxWidth="sm"
            TransitionComponent={Transition}
            keepMounted
            onClose={handleClose}
            aria-describedby="alert-dialog-slide-description"
        >
            <DialogTitle sx={{ textAlign: 'center' }}>Xác nhận thanh toán</DialogTitle>
            <DialogContent>
                <Grid container spacing={3}>
                    <Grid item xs={6}>
                        <Typography>Hóa đơn:</Typography>
                        <Typography>Khách hàng:</Typography>
                        <Typography>Nhân viên:</Typography>
                        <Typography>Tổng tiền hàng:</Typography>
                        <Typography>Tổng tiền thuế VAT:</Typography>
                        <Typography>Giảm giá:</Typography>
                        <Typography>Đã thanh toán:</Typography>
                        <Divider variant="middle" component="div" sx={{ my: 1 }} />
                        <Typography>Thành tiền:</Typography>
                        <Typography>Hình thức thanh toán:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                        <Typography color="secondary" align="right">
                            {data.invoiceId}
                        </Typography>
                        <Typography align="right">KH{data?.customerId}</Typography>
                        <Typography align="right">NV{data?.userId}</Typography>
                        <Typography align="right">{Number(data.totalAmount).toLocaleString('vi-VN')} VNĐ</Typography>
                        <Typography align="right">{Number(data.totalTax).toLocaleString('vi-VN')} VNĐ</Typography>
                        <Typography align="right">{Number(data.discountAmount).toLocaleString('vi-VN')} VNĐ</Typography>
                        <Typography align="right">{Number(data.totalPayment).toLocaleString('vi-VN')} VNĐ</Typography>
                        <Divider variant="middle" component="div" sx={{ my: 1 }} />
                        <Typography color="secondary" fontWeight="bold" align="right">
                            {Number(data.finalTotal - data.totalPayment).toLocaleString('vi-VN')} VNĐ
                        </Typography>
                        <Typography align="right">{alignmentText(alignment)}</Typography>
                    </Grid>
                </Grid>

                {alignment === 'cash' && (
                    <>
                        <Typography variant="h6" sx={{ mt: 2 }}>
                            Thanh toán bằng tiền mặt
                        </Typography>
                        <Box display="flex" gap={1} sx={{ my: 1, flexWrap: 'wrap' }}>
                            {denominations.map((denomination) => (
                                <Button
                                    key={denomination}
                                    variant="outlined"
                                    onClick={() => setAmountGiven(denomination)}
                                >
                                    {denomination.toLocaleString()} VNĐ
                                </Button>
                            ))}
                        </Box>
                        <TextField
                            label="Nhập số tiền khách đưa"
                            type="number"
                            fullWidth
                            value={amountGiven}
                            onChange={(e) => setAmountGiven(Number(e.target.value))}
                            sx={{ my: 1 }}
                        />
                        {calculateChange() >= 0 && (
                            <Typography>
                                Tiền thừa:{' '}
                                <span
                                    style={{
                                        color: 'green',
                                        fontSize: '20px',
                                        fontWeight: 'bold',
                                    }}
                                >
                                    {calculateChange().toLocaleString()} VNĐ
                                </span>
                            </Typography>
                        )}
                    </>
                )}

                {alignment === 'bank' && (
                    <Box textAlign="center" sx={{ mt: 2 }}>
                        <Typography variant="h6">Mã QR Chuyển khoản</Typography>
                        {data && (
                            <Box
                                component="img"
                                src={`https://api.vietqr.io/image/970423-24060462992-tAesWWw.jpg?accountName=HUYNH%20THIEN%20BAO&amount=${data.finalTotal}&addInfo=id${data.invoiceId}`}
                                alt="QR Code"
                                sx={{ width: 150, height: 150, marginTop: 2 }}
                            />
                        )}
                        <Typography sx={{ mt: 1 }}>Vui lòng quét mã để chuyển khoản.</Typography>
                        <Button
                            onClick={() => {
                                window.print();
                            }}
                        >
                            In mã
                        </Button>
                    </Box>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="secondary">
                    Hủy
                </Button>
                <Button onClick={handleSubmit} variant="contained" color="primary">
                    Xác nhận
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default DialogPayment;
