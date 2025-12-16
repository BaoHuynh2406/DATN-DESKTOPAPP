import { useState, useEffect } from 'react';
import { AppBar, Toolbar, IconButton, InputBase, Box, Tooltip, Menu, MenuItem, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import FlipSharpIcon from '@mui/icons-material/FlipSharp';
import CachedIcon from '@mui/icons-material/Cached';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import DataSaverOffOutlinedIcon from '@mui/icons-material/DataSaverOffOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import './Header.css'; // Nhập tệp CSS
import HoaDonTab from './HoaDonTab.jsx';
import { useSelector, useDispatch } from 'react-redux';
import { Notyf } from 'notyf';
import { useNavigate } from 'react-router-dom';
import { fetchUserCurrent } from '@/redux/UserCurrent';

const notyf = new Notyf({
    position: {
        x: 'right',
        y: 'bottom',
    },
    dismissible: true,
});

function Header({ isOrderLayout = true }) {
    const { data } = useSelector((state) => state.UserCurrent);
    const dispatch = useDispatch();
    const navigate = useNavigate(); // Khởi tạo navigate
    const [anchorEl, setAnchorEl] = useState(null);
    const openMenu = Boolean(anchorEl);

    useEffect(() => {
        if (!data) {
            dispatch(fetchUserCurrent());
        }
    }, [data]);

    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleNavigate = (url) => {
        navigate(`/${url}`); // Điều hướng tới trang lịch sử hóa đơn
        handleMenuClose();
    };

    const handleSync = async () => {
        await dispatch(getAllInvoiceForUserCurrent(data?.userId));
        notyf.success('Đã đồng bộ hóa.');
    };

    return (
        <AppBar position="static" color="primary" className="header">
            <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {/* Biểu tượng menu với Tooltip */}
                    <IconButton
                        edge="start"
                        color="inherit"
                        sx={{ fontSize: '45px', fontWeight: 'bold' }}
                        onClick={handleMenuOpen} // Mở menu khi nhấn vào menu icon
                    >
                        <MenuIcon sx={{ fontSize: 'inherit', fontWeight: 'inherit' }} />
                    </IconButton>
                    {/* Thanh tìm kiếm */}
                    <Box className="search-box" sx={{ mx: 1 }}>
                        <SearchIcon style={{ color: '#666' }} />
                        <InputBase placeholder="Tìm theo mã hoặc tên hàng" sx={{ ml: 1, flex: 1 }} />
                    </Box>
                </Box>

                {/* Tabs khu vực trung tâm */}
                <Box className="tabs-container" sx={{ position: 'relative', flex: 1, overflowX: 'hidden', mx: 2 }}>
                    {isOrderLayout && <HoaDonTab />}
                </Box>

                {/* Khu vực bên phải */}
                <Box className="right-section" sx={{ display: 'flex', alignItems: 'center' }}>
                    {/* Nút đồng bộ hóa */}
                    {isOrderLayout && (
                        <IconButton color="inherit" onClick={handleSync}>
                            <Tooltip title="Đồng bộ hóa" placement="left">
                                <CachedIcon />
                            </Tooltip>
                        </IconButton>
                    )}
                    {/* Thông báo */}
                    <IconButton color="inherit">
                        <NotificationsIcon />
                    </IconButton>
                    <span className="divider" />
                    {/* Thông tin người dùng */}
                    <IconButton color="inherit">
                        <PersonIcon />
                    </IconButton>
                    <span>{data?.fullName}</span>
                    {/* Nút cài đặt */}
                    <IconButton color="inherit" className="icon-button" style={{ marginLeft: '10px' }}>
                        <SettingsIcon />
                    </IconButton>
                </Box>
            </Toolbar>

            {/* Menu lịch sử hóa đơn */}
            <Menu
                anchorEl={anchorEl}
                open={openMenu}
                onClose={handleMenuClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
            >
                <MenuItem onClick={() => handleNavigate('order')}>
                    <StorefrontOutlinedIcon
                        sx={{
                            marginRight: '10px',
                        }}
                    />
                    <Typography> Bán hàng</Typography>
                </MenuItem>
                <MenuItem onClick={() => handleNavigate('InvoiceHistory')}>
                    {' '}
                    <HistoryOutlinedIcon
                        sx={{
                            marginRight: '10px',
                        }}
                    />
                    <Typography> Lịch sử đơn hàng của bạn</Typography>
                </MenuItem>
                <MenuItem onClick={() => handleNavigate('thong-ke')}>
                    <DataSaverOffOutlinedIcon
                        sx={{
                            marginRight: '10px',
                        }}
                    />
                    <Typography>Thống kê ca</Typography>
                </MenuItem>
            </Menu>
        </AppBar>
    );
}

export default Header;
