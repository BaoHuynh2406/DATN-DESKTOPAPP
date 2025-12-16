import React, { useState, useEffect } from 'react';
import { Box, Typography, Button } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import FlashOnIcon from '@mui/icons-material/FlashOn'; // Biểu tượng cho "Bán nhanh"
import AccessTimeIcon from '@mui/icons-material/AccessTime'; // Biểu tượng cho "Bán thường"
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { useDispatch } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { postUserLogout } from '@/redux/UserCurrent';

function Footer({ isOrderLayout = true }) {
    const [currentDateTime, setCurrentDateTime] = useState(new Date());
    const [selectedButton, setSelectedButton] = useState('ban-thuong'); // Trạng thái mặc định là "Bán thường"
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        // Cập nhật thời gian mỗi giây
        const intervalId = setInterval(() => {
            setCurrentDateTime(new Date());
        }, 1000);

        // Cleanup interval khi component unmount
        return () => clearInterval(intervalId);
    }, []);

    // Định dạng ngày tháng theo thứ tự ngày/tháng/năm
    const formattedTime = currentDateTime.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
    const formattedDate = currentDateTime.toLocaleDateString('vi-VN'); // Định dạng cho Việt Nam: ngày/tháng/năm

    const handleButtonClick = (type) => {
        setSelectedButton(type);
        const updatedParams = new URLSearchParams(searchParams); // Tạo một bản sao của `searchParams`
        if (type === 'ban-nhanh') {
            updatedParams.set('quickMode', true); // Thay đổi tham số
        } else {
            updatedParams.set('quickMode', false);
        }

        setSearchParams(updatedParams); // Cập nhật lại `searchParams`
    };

    const handleSignOut = async () => {
        try {
            await dispatch(postUserLogout());
            navigate('/login');
        } catch (error) {
            alert('Error: ' + error.message);
        }
    };

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 20px',
                backgroundColor: '#fff',
                borderTop: '1px solid #ddd',
                zIndex: 999,
            }}
        >
            <Box sx={{ display: isOrderLayout ? 'flex' : 'none', alignItems: 'center' }}>
                <Button
                    startIcon={<FlashOnIcon />}
                    variant={selectedButton === 'ban-nhanh' ? 'contained' : 'text'}
                    sx={{
                        color: selectedButton === 'ban-nhanh' ? 'black' : 'black',
                        backgroundColor: selectedButton === 'ban-nhanh' ? '#D9D9D9' : 'transparent',
                        fontWeight: selectedButton === 'ban-nhanh' ? 'bold' : 'normal',
                        boxShadow: 'none',
                    }}
                    onClick={() => handleButtonClick('ban-nhanh')}
                >
                    Bán nhanh
                </Button>
                <Button
                    startIcon={<AccessTimeIcon />}
                    variant={selectedButton === 'ban-thuong' ? 'contained' : 'text'}
                    sx={{
                        marginLeft: '10px',
                        color: selectedButton === 'ban-thuong' ? '  black' : 'black',
                        backgroundColor: selectedButton === 'ban-thuong' ? '#D9D9D9' : 'transparent',
                        fontWeight: selectedButton === 'ban-thuong' ? 'bold' : 'normal',
                        boxShadow: 'none',
                    }}
                    onClick={() => handleButtonClick('ban-thuong')}
                >
                    Bán thường
                </Button>
            </Box>
            {!isOrderLayout && <Typography fontWeight="bold">RetailHub</Typography>}

            <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'right' }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginRight: '5px' }}>
                    <Typography variant="body1">{formattedTime}</Typography>
                    <Typography variant="body2">{formattedDate}</Typography>
                </Box>
                <LogoutRoundedIcon
                    onClick={handleSignOut}
                    style={{ color: 'red', fontSize: '30px', marginLeft: '10px', cursor: 'pointer' }}
                />
            </Box>
        </Box>
    );
}

export default Footer;
