import React, { useEffect, useState } from 'react';
import {
    Box,
    TextField,
    InputAdornment,
    IconButton,
    Button,
    Pagination,
    Typography,
    Grid,
    Divider,
    ToggleButton,
    ToggleButtonGroup,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Slide,
    Autocomplete,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import ProductItem from './ProductItem';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import LocalAtmRoundedIcon from '@mui/icons-material/LocalAtmRounded';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded';
import DialogPayment from './DialogPayment';
import { axiosSecure } from '@/config/axiosInstance';
import { fetchInvoiceAsync } from '@/redux/Payment/PaymentSlice';
import { updateCustomerInvoiceAsync, exchangePoints } from '@/redux/HoaDon/HoaDonSlice';

function Paymnet({ handleSetPayment }) {
    const [alignment, setAlignment] = useState('cash');
    const [open, setOpen] = useState(false);
    const { data } = useSelector((state) => state.Paymnet);

    const invoices = useSelector((state) => state.HoaDon.data);
    const selectIndex = useSelector((state) => state.HoaDon.selectIndex);
    const [customer, setCustomer] = useState(null);
    const [newCustomer, setNewCustomer] = useState({
        fullName: '',
    });
    const [options, setOptions] = useState([]);
    const dispatch = useDispatch();

    useEffect(() => {
        const invoiceId = invoices[selectIndex]?.invoiceId;
        const customerId = invoices[selectIndex]?.customerId;
        axiosSecure.get(`/api/customer/${customerId}`).then((response) => {
            setCustomer(response.data.data);
            handleFind(response.data.data.phoneNumber);
        });
        if (!invoiceId) {
            handleSetPayment(false);
            return;
        }
        dispatch(fetchInvoiceAsync({ invoiceId })).then((response) => {
            if (response.payload.finalTotal == 0) {
                handleSetPayment(false);
                return;
            }
        });
    }, [selectIndex, invoices]);

    const handleFind = (phone) => {
        if (!phone || phone.trim() === '') return;

        axiosSecure
            .get(`/api/customer/find`, { params: { phoneNumber: phone } })
            .then((response) => {
                setOptions(response.data.data || []);
            })
            .catch((error) => {
                console.error(error);
            });
    };

    const handleSelectCustomer = (event, value) => {
        if (value) {
            setCustomer(value);
        }
    };
    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleChange = (event, newAlignment) => {
        setAlignment(newAlignment);
    };

    const handleExchange = async () => {
        try {
            await dispatch(
                exchangePoints({
                    invoiceId: invoices[selectIndex]?.invoiceId,
                    customerId: customer.customerId,
                }),
            ).unwrap();
            await axiosSecure.get(`/api/customer/${customer.customerId}`).then((response) => {
                setCustomer(response.data.data);
            });
            await dispatch(fetchInvoiceAsync({ invoiceId: invoices[selectIndex]?.invoiceId }));
        } catch (err) {
            console.log(err.message);
        }
    };

    const handleAddCustomer = async () => {
        const response = await axiosSecure.post('/api/customer/create', {
            phoneNumber: customer.phoneNumber,
            fullName: newCustomer.fullName,
        });
        setCustomer(response.data.data);
        handleFind(response.data.data.phoneNumber);
        dispatch(
            updateCustomerInvoiceAsync({
                invoiceId: invoices[selectIndex]?.invoiceId,
                customerId: response.data.data.customerId,
            }),
        );
    };

    return (
        <Box
            sx={{
                position: 'relative',
                width: 'auto',
                height: ' -webkit-fill-available',
                backgroundColor: 'white',
                borderRadius: '20px',
                margin: '10px',
                boxShadow: 'rgba(100, 100, 111, 0.2) 0px 7px 29px 0px',
            }}
        >
            {/* Tool bar */}
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 20px',
                    borderBottom: '1px solid #ddd',
                }}
            >
                <Typography width="100%" variant="contained" component="h2">
                    Tạm tính hóa đơn: ID{data?.invoiceId || '...'}
                </Typography>
                <IconButton
                    onClick={() => {
                        handleSetPayment(false);
                    }}
                >
                    <ArrowBackRoundedIcon />
                </IconButton>
            </Box>

            {/* Content */}
            <Box
                width="100%"
                sx={{
                    padding: '10px 20px',
                }}
            >
                <Box width="100%" display="flex" justifyContent="space-between" alignItems="center">
                    <Typography width="100%" variant="contained" fontWeight="bold">
                        SĐT khách hàng:
                    </Typography>
                    <Autocomplete
                        fullWidth
                        value={customer?.phoneNumber || ''} // Hiển thị giá trị số điện thoại
                        onChange={(event, newValue) => {
                            // Xử lý khi chọn hoặc nhập giá trị mới
                            if (typeof newValue === 'string') {
                                setCustomer({ ...customer, phoneNumber: newValue });
                            } else if (newValue && newValue.phoneNumber) {
                                setCustomer(newValue); // Chọn từ danh sách options
                                dispatch(
                                    updateCustomerInvoiceAsync({
                                        invoiceId: invoices[selectIndex]?.invoiceId,
                                        customerId: newValue.customerId,
                                    }),
                                );
                            } else {
                                setCustomer(null); // Xóa giá trị
                                dispatch(
                                    updateCustomerInvoiceAsync({
                                        invoiceId: invoices[selectIndex]?.invoiceId,
                                        customerId: 1000,
                                    }),
                                );
                            }
                        }}
                        inputValue={customer?.phoneNumber || ''} // Đặt giá trị nhập
                        onInputChange={(event, newInputValue) => {
                            setCustomer({ ...customer, phoneNumber: newInputValue }); // Cập nhật giá trị khi nhập
                            handleFind(newInputValue); // Gọi API tìm kiếm
                        }}
                        options={options} // Danh sách kết quả tìm kiếm
                        getOptionLabel={(option) => (typeof option === 'string' ? option : option.phoneNumber || '')}
                        filterOptions={(x) => x}
                        freeSolo
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                placeholder="Nhập SĐT"
                                fullWidth
                                variant="outlined"
                                sx={{ margin: '10px 0' }}
                            />
                        )}
                        renderOption={(props, option) => (
                            <li {...props} key={option.customerId}>
                                {option.phoneNumber} - {option.fullName}
                            </li>
                        )}
                    />
                </Box>
                {options.length ? (
                    <Box
                        width="100%"
                        display="flex"
                        justifyContent="space-between"
                        marginBottom="20px"
                        alignItems="center"
                    >
                        <Typography width="100%" variant="contained" fontWeight="bold">
                            Khách hàng:
                        </Typography>
                        <Typography width="100%" variant="contained">
                            {customer?.fullName || '?'} - {customer?.points?.toLocaleString() || '0'} điểm
                            {customer?.customerId != 1000 && (
                                <Button
                                    sx={{
                                        marginLeft: '20px',
                                        width: '30%',
                                    }}
                                    onClick={() => {
                                        handleExchange();
                                    }}
                                >
                                    Đổi điểm
                                </Button>
                            )}
                        </Typography>
                    </Box>
                ) : (
                    ''
                )}

                {!options.length && (
                    <Box
                        width="100%"
                        display="flex"
                        justifyContent="space-between"
                        marginBottom="20px"
                        alignItems="center"
                    >
                        <Typography width="100%" variant="contained" fontWeight="bold">
                            Tên khách:
                        </Typography>
                        <TextField
                            value={newCustomer.fullName}
                            onChange={(e) => setNewCustomer((prev) => ({ ...prev, fullName: e.target.value }))}
                            variant="standard"
                            sx={{ margin: '10px 0' }}
                        />
                        <Button
                            onClick={() => {
                                handleAddCustomer();
                            }}
                        >
                            Add
                        </Button>
                    </Box>
                )}

                <Divider variant="middle" component="div" />

                <Box width="100%" display="flex" justifyContent="space-between" alignItems="center">
                    <Typography width="100%" variant="contained" fontWeight="bold">
                        Tổng tiền hàng:
                    </Typography>
                    <TextField
                        slotProps={{
                            input: {
                                endAdornment: <InputAdornment position="end">VNĐ</InputAdornment>,
                            },
                        }}
                        inputProps={{ style: { textAlign: 'right' }, onFocus: (event) => event.target.blur() }}
                        value={Number(data?.totalAmount || '0').toLocaleString('vi-VN')}
                        textAlign="end"
                        fullWidth
                        readOnly
                        variant="standard"
                        sx={{ margin: '10px 0' }}
                    />
                </Box>
                <Box width="100%" display="flex" justifyContent="space-between" alignItems="center">
                    <Typography width="100%" variant="contained" fontWeight="bold">
                        Tổng tiền thuế VAT:
                    </Typography>
                    <TextField
                        slotProps={{
                            input: {
                                endAdornment: <InputAdornment position="end">VNĐ</InputAdornment>,
                            },
                        }}
                        readOnly
                        inputProps={{ style: { textAlign: 'right' }, onFocus: (event) => event.target.blur() }}
                        value={Number(data?.totalTax || '0').toLocaleString('vi-VN')}
                        fullWidth
                        variant="standard"
                        sx={{ margin: '10px 0' }}
                    />
                </Box>

                <Box width="100%" display="flex" justifyContent="space-between" alignItems="center">
                    <Typography width="100%" variant="contained" fontWeight="bold">
                        Đã giảm:
                    </Typography>
                    <TextField
                        slotProps={{
                            input: {
                                endAdornment: <InputAdornment position="end">đ</InputAdornment>,
                            },
                        }}
                        placeholder=""
                        inputProps={{ style: { textAlign: 'right' }, onFocus: (event) => event.target.blur() }}
                        value={Number(data?.discountAmount || '0').toLocaleString('vi-VN')}
                        fullWidth
                        readOnly
                        variant="standard"
                        sx={{ margin: '10px 0' }}
                    />
                </Box>

                <Divider variant="inset" component="div" />

                <Box
                    width="100%"
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{
                        paddingTop: '20px',
                    }}
                >
                    <Typography color="#ab781f" width="50%" variant="contained" fontWeight="bold">
                        Tổng thanh toán:
                    </Typography>
                    <Typography color="#ab781f" variant="contained" fontWeight="bold">
                        {Number(data?.finalTotal || '0').toLocaleString('vi-VN')} VNĐ
                    </Typography>
                </Box>
            </Box>

            <Divider variant="middle" component="div" />

            {/* Phương thức thanh toán */}
            <Box
                sx={{
                    marginTop: '20px',
                    padding: '10px 20px',
                }}
            >
                <Typography textAlign="center" component="h3" variant="contained">
                    Phương thức thanh toán
                </Typography>

                <ToggleButtonGroup
                    color="primary"
                    value={alignment}
                    exclusive
                    onChange={handleChange}
                    aria-label="Platform"
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        marginY: '10px',
                    }}
                >
                    <ToggleButton value="cash">
                        <LocalAtmRoundedIcon
                            sx={{
                                marginX: '10px',
                            }}
                        />{' '}
                        Tiền mặt
                    </ToggleButton>
                    <ToggleButton value="bank">
                        <AccountBalanceRoundedIcon
                            sx={{
                                marginX: '10px',
                            }}
                        />{' '}
                        Chuyển khoản
                    </ToggleButton>
                </ToggleButtonGroup>
            </Box>
            {/* Button thanh toán */}
            <Box
                sx={{
                    position: 'absolute',
                    bottom: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                }}
            >
                <Button onClick={handleClickOpen} size="large" variant="contained" color="primary">
                    Xác nhận thanh toán
                </Button>
            </Box>

            {open ? (
                <DialogPayment
                    open={open}
                    handleClose={handleClose}
                    alignment={alignment}
                    invoiceId={invoices[selectIndex]?.invoiceId}
                />
            ) : (
                <></>
            )}
        </Box>
    );
}

export default Paymnet;
