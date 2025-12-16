import * as React from 'react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
    Box,
    Button,
    Checkbox,
    CssBaseline,
    FormControlLabel,
    Divider,
    FormLabel,
    FormControl,
    Link,
    TextField,
    Typography,
    Stack,
    IconButton,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Notyf } from 'notyf';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import MuiCard from '@mui/material/Card';

import ForgotPassword from './ForgotPassword';
import { GoogleIcon } from './CustomIcons';
import { postUserLogin } from '@/redux/UserCurrent';
import logo from '@/assets/logo/logo-and-sub.svg';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SettingsIcon from '@mui/icons-material/Settings';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

// Configure notyf globally
const notyf = new Notyf({
    position: { x: 'right', y: 'top' },
    dismissible: true,
});

// Styled Components
const Card = styled(MuiCard)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    alignSelf: 'center',
    width: '100%',
    padding: theme.spacing(4),
    gap: theme.spacing(2),
    margin: 'auto',
    [theme.breakpoints.up('sm')]: { maxWidth: '500px' },
    boxShadow: 'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
}));

const SignInContainer = styled(Stack)(({ theme }) => ({
    padding: 20,
    paddingTop: 50,
}));

export default function SignIn() {
    const [rememberMe, setRememberMe] = useState(false);
    const [open, setOpen] = useState(false);
    const emailRef = useRef(null);
    const passwordRef = useRef(null);

    const [openDialog, setOpenDialog] = useState(false); // State quản lý dialog
    const [ipAddress, setIpAddress] = useState(localStorage.getItem('ip') || '');

    const handleOpenDialog = () => setOpenDialog(true);
    const handleCloseDialog = () => setOpenDialog(false);

    const handleSaveIp = () => {
        if (!ipAddress) {
            return;
        }
        localStorage.setItem('ip', ipAddress); // Lưu IP vào localStorage
        notyf.success('Đã lưu IP đăng nhập'); // Hiển thị thông báo
        handleCloseDialog();
    };

    const navigate = useNavigate();
    const dispatch = useDispatch();

    useEffect(() => {
        const savedEmail = localStorage.getItem('userEmail');
        const savedPassword = localStorage.getItem('userPassword');
        if (savedEmail && savedPassword) {
            emailRef.current.value = savedEmail;
            passwordRef.current.value = savedPassword;
            setRememberMe(true);
        }
    }, []);

    const handleExit = useCallback(() => {
        window.api.quitApp();
    }, []);

    const handleSubmit = useCallback(
        async (event) => {
            event.preventDefault();
            const email = emailRef.current?.value || '';
            const password = passwordRef.current?.value || '';
            try {
                const user = { email, password };
                const result = await dispatch(postUserLogin(user)).unwrap();
                if (!result) {
                    notyf.error('Sai email hoặc mật khẩu!');
                    return;
                }

                if (rememberMe) {
                    rememberUserData(email, password);
                } else {
                    clearUserData();
                }

                navigate('/order');
            } catch (error) {
                notyf.error('Đã xảy ra lỗi trong quá trình đăng nhập!');
                console.error(error);
            }
        },
        [dispatch, rememberMe, navigate],
    );

    const rememberUserData = (email, password) => {
        localStorage.setItem('userEmail', email);
        localStorage.setItem('userPassword', password);
    };

    const clearUserData = () => {
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userPassword');
    };

    return (
        <>
            <CssBaseline enableColorScheme />
            <SignInContainer direction="column" justifyContent="space-between">
                <Box sx={{ position: 'fixed', bottom: 20, right: 20 }}>
                    <IconButton onClick={handleExit} size="large">
                        <PowerSettingsNewIcon color="error" />
                    </IconButton>
                </Box>

                <Card variant="outlined">
                    <Box display="flex" justifyContent="center">
                        <img src={logo} width="150px" alt="logo" />
                    </Box>
                    <Typography
                        component="h1"
                        variant="h4"
                        sx={{ width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)' }}
                    >
                        Đăng nhập
                    </Typography>

                    <Box
                        component="form"
                        onSubmit={handleSubmit}
                        noValidate
                        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
                    >
                        <FormControl>
                            <FormLabel htmlFor="email">Email</FormLabel>
                            <TextField
                                inputRef={emailRef}
                                id="email"
                                type="email"
                                placeholder="your@email.com"
                                autoComplete="email"
                                required
                                fullWidth
                                variant="outlined"
                            />
                        </FormControl>

                        <FormControl>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <FormLabel htmlFor="password">Mật khẩu</FormLabel>
                                <Link onClick={() => setOpen(true)} variant="body2">
                                    Quên mật khẩu?
                                </Link>
                            </Box>
                            <TextField
                                inputRef={passwordRef}
                                name="password"
                                placeholder="••••••"
                                type="password"
                                id="password"
                                autoComplete="current-password"
                                required
                                fullWidth
                                variant="outlined"
                            />
                        </FormControl>

                        <FormControlLabel
                            control={
                                <Checkbox
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    checked={rememberMe}
                                    color="primary"
                                />
                            }
                            label="Lưu tài khoản"
                        />

                        <ForgotPassword open={open} handleClose={() => setOpen(false)} />

                        <Button type="submit" fullWidth variant="contained">
                            Đăng nhập
                        </Button>
                    </Box>
                    <Divider>hoặc</Divider>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button
                            type="button"
                            fullWidth
                            variant="outlined"
                            onClick={() => notyf.success('Đăng nhập với GG')}
                            startIcon={<GoogleIcon />}
                        >
                            Đăng nhập với Google
                        </Button>
                    </Box>
                </Card>
            </SignInContainer>

            <Box
                sx={{
                    position: 'fixed',
                    bottom: 16,
                    left: 16,
                    zIndex: 999,
                }}
            >
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleOpenDialog}
                    sx={{
                        minWidth: '48px',
                        minHeight: '48px',
                        borderRadius: '50%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        boxShadow: 3,
                    }}
                >
                    <SettingsIcon />
                </Button>
            </Box>

            {/* Dialog nhập IP */}
            <Dialog open={openDialog} maxWidth="sm" onClose={handleCloseDialog}>
                <DialogTitle>IP Server</DialogTitle>
                <DialogContent
                    sx={{
                        width: '100%',
                    }}
                >
                    <TextField
                        fullWidth
                        autoFocus
                        margin="dense"
                        id="ip"
                        type="text"
                        variant="outlined"
                        value={ipAddress}
                        onChange={(e) => setIpAddress(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog} color="secondary">
                        Hủy
                    </Button>
                    <Button
                        onClick={() => {
                            localStorage.removeItem('ip'); // Xóa IP khỏi localStorage
                            setIpAddress(''); // Cập nhật state ipAddress thành giá trị mặc định (rỗng)
                            handleCloseDialog();
                        }}
                        color="secondary"
                    >
                        Khôi phục mặc định
                    </Button>
                    <Button onClick={handleSaveIp} color="primary">
                        Lưu
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
