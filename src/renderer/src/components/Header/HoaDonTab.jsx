import React, { useEffect, useState } from 'react';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton, Tabs, Tab, Box, Menu, MenuItem, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import {
    selectHoaDon,
    getAllInvoiceForUserCurrent,
    creatNewInvoiceAsync,
    cancelInvoiceAsync,
} from '@/redux/HoaDon/HoaDonSlice';

function HoaDonTab() {
    const dispatch = useDispatch();
    const { data, selectIndex } = useSelector((state) => state.HoaDon);
    const { data: userData } = useSelector((state) => state.UserCurrent);
    const [anchorEl, setAnchorEl] = useState(null);

    // Lấy dữ liệu hóa đơn cho user hiện tại
    useEffect(() => {
        if (!userData) return;
        dispatch(getAllInvoiceForUserCurrent());
    }, [userData]);

    // Tự động tạo hoá đơn khi không có hoá đơn nào
    useEffect(() => {
        if (!userData) return;

        if (data.length === 0) {
            dispatch(getAllInvoiceForUserCurrent()).then((r) => {
                if (r.payload.length === 0) {
                    dispatch(creatNewInvoiceAsync());
                }
            });
        }
    }, [data]);

    const open = Boolean(anchorEl);

    // Update index từ Redux khi tab thay đổi
    const handleTabChange = (event, newValue) => {
        dispatch(selectHoaDon(newValue));
    };

    // Đóng tab
    const handleTabClose = (index) => {
        // Nếu chỉ còn 1 tab thì không xóa
        if (data.length === 1) return;
        dispatch(cancelInvoiceAsync(index));
    };

    // Thêm tab mới
    const handleAddTab = () => {
        dispatch(creatNewInvoiceAsync());
        dispatch(selectHoaDon(data.length));
    };

    const handleMoreTabsClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleCloseDropdown = () => {
        setAnchorEl(null);
    };

    const handleDropdownItemClick = (index) => {
        dispatch(selectHoaDon(index)); // Chọn tab từ menu
        handleCloseDropdown();
    };

    return (
        <>
            <Tabs value={selectIndex} onChange={handleTabChange} sx={{ '.MuiTabs-indicator': { display: 'none' } }}>
                {data.slice(0, 4).map((tab, idx) => (
                    <Tab
                        key={tab.stt}
                        label={
                            <Box
                                sx={{
                                    flexGrow: 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    backgroundColor: selectIndex === idx ? '#EDEEF1' : 'transparent',
                                    padding: '8px 10px',
                                    borderRadius: '8px',
                                    boxShadow: selectIndex === idx ? '0px 4px 8px rgba(0, 0, 0, 0.1)' : 'none',
                                    position: 'relative',
                                }}
                            >
                                <span
                                    style={{
                                        color: selectIndex === idx ? '#000' : '#C9C9C9',
                                        fontWeight: selectIndex === idx ? 'bold' : 'normal',
                                        fontSize: selectIndex === idx ? 'inherit' : '80%', // Dùng "inherit" để giữ font mặc định và "smaller" để giảm khi không được chọn
                                        paddingTop: '3px', // Đẩy chữ xuống bằng cách thêm khoảng cách phía trên
                                        display: 'inline-block', // Đảm bảo paddingTop hoạt động chính xác với inline elements
                                    }}
                                >
                                    Hóa đơn {tab.stt}
                                </span>
                                <Typography
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleTabClose(idx);
                                    }}
                                    display="flex"
                                    alignItems="center"
                                    className="icon-button"
                                    sx={{ color: selectIndex === idx ? 'black' : 'white', marginX: 1 }}
                                >
                                    <CloseIcon style={{ fontSize: '14px' }} />
                                </Typography>
                                {selectIndex === idx && (
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            bottom: -20,
                                            left: 0,
                                            right: 0,
                                            height: '32px',
                                            backgroundColor: '#EDEEF1',
                                        }}
                                    />
                                )}
                            </Box>
                        }
                    />
                ))}
                {data.length > 4 && (
                    <IconButton onClick={handleMoreTabsClick} sx={{ color: 'white' }}>
                        ...
                    </IconButton>
                )}
            </Tabs>

            <IconButton size="large" className="icon-button" onClick={handleAddTab}>
                <AddCircleOutlineIcon style={{ color: 'white', marginRight: '-1px' }} />
            </IconButton>

            <Menu anchorEl={anchorEl} open={open} onClose={handleCloseDropdown}>
                {data.slice(4).map((tab, idx) => (
                    <MenuItem key={tab.stt} onClick={() => handleDropdownItemClick(idx + 4)}>
                        Hóa đơn {tab.stt}
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}

export default HoaDonTab;
