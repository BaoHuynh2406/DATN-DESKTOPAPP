import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import VisibilityIcon from '@mui/icons-material/Visibility';

import { Box, Typography, InputBase, IconButton, Tooltip, Button } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CachedIcon from '@mui/icons-material/Cached';
import { fetchInvoicesForUserCurrent } from '@/redux/HoaDon/invoiceSlice';
import TablePagination from '@/components/TableCustom/TablePagination';
import { axiosSecure, axiosPublic } from '@/config/axiosInstance';
import InvoiceDetailDialog from './InvoiceDetailDialog';
import Search from './search';

const InvoiceHistory = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);

    const columns = [
        { field: 'invoiceId', headerName: 'Mã hóa đơn', width: 150 },
        { field: 'userFullName', headerName: 'Nhân viên', width: 150 },
        { field: 'fullName', headerName: 'Khách hàng', width: 170 },
        { field: 'phoneNumber', headerName: 'SĐT Khách hàng', width: 150 },
        { field: 'invoiceDate', headerName: 'Ngày lập hóa đơn', width: 200 },
        {
            field: 'finalTotal',
            headerName: 'Số tiền',
            width: 150,
            renderCell: (params) => {
                const value = params.value;
                if (value != null) {
                    return new Intl.NumberFormat('vi-VN', {
                        style: 'currency',
                        currency: 'VND',
                    }).format(value);
                }
                return '';
            },
        },
        {
            field: 'status',
            headerName: 'Trạng thái',
            width: 150,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params) => {
                const getStatusStyle = (status) => {
                    switch (status) {
                        case 'PENDING':
                            return { backgroundColor: '#FFA500', color: 'white' };
                        case 'PAID':
                            return { backgroundColor: '#008000', color: 'white' };
                        case 'RETURN':
                            return { backgroundColor: '#FF0000', color: 'white' };
                        default:
                            return { backgroundColor: '#CCCCCC', color: 'black' }; // Mặc định
                    }
                };

                const style = {
                    ...getStatusStyle(params.row.status),
                    borderRadius: '10px',
                    padding: '4px 8px',
                    fontWeight: 'bold',
                };

                return (
                    <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <div>
                            <label style={style}>{params.row.status}</label>
                        </div>
                    </Box>
                );
            },
        },
        {
            field: 'actions',
            headerName: 'Xem chi tiết',
            width: 150,
            headerAlign: 'center',
            align: 'center',
            sortable: false,
            renderCell: (params) => (
                <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                    <IconButton color="primary" onClick={() => handleEdit(params.row)}>
                        <VisibilityIcon />
                    </IconButton>
                </Box>
            ),
        },
    ];

    // Quay lại trang trước
    const handleBack = () => {
        navigate('/order');
    };

    const handleEdit = async (row) => {
        try {
            const response = await axiosSecure.get(`/api/v1/invoice/get/${row.invoiceId}`);
            setSelectedInvoice(response.data.data);
            setOpenDialog(true);
        } catch (error) {
            console.error('Lỗi khi tải dữ liệu hóa đơn:', error);
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedInvoice(null);
    };

    return (
        <Box
            sx={{
                height: '100%',
                width: 'auto',
                overflow: 'auto',
                padding: 2,
            }}
        >
            <Typography variant="h4" gutterBottom>
                LỊCH SỬ HÓA ĐƠN CỦA BẠN
            </Typography>

            <Button variant="outlined" color="primary" onClick={handleBack} sx={{ mb: 2 }}>
                Quay Lại
            </Button>

            <Search />

            <TablePagination
                columns={columns}
                stt={true}
                id="invoiceId"
                dispatchHandle={fetchInvoicesForUserCurrent}
                sliceName="InvoiceHistory"
                additionalParams={{
                    status: 'PAID,PENDING',
                }}
            />

            {selectedInvoice && (
                <InvoiceDetailDialog open={openDialog} onClose={handleCloseDialog} invoiceData={selectedInvoice} />
            )}
        </Box>
    );
};

export default InvoiceHistory;
