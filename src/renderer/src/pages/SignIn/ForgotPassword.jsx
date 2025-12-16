import * as React from 'react';
import PropTypes from 'prop-types';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    OutlinedInput,
} from '@mui/material';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { sendResetPasswordCode, resetPassword } from '@/redux/UserCurrent';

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

function ForgotPassword({ open, handleClose }) {
    const [step, setStep] = useState(1);
    const [formState, setFormState] = useState({
        email: '',
        otp: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(false); // Thêm trạng thái loading
    const dispatch = useDispatch();

    // Hàm xử lý thay đổi giá trị của các input
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormState((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    };

    // Gửi mã OTP
    const sendOtp = async () => {
        if (!formState.email) {
            notyf.error('Vui lòng nhập email của bạn');
            return;
        }

        setLoading(true);
        try {
            const response = await dispatch(sendResetPasswordCode(formState.email)).unwrap();
            notyf.success(`Mã OTP đã được gửi: ${response}`);
            setStep(2);
        } catch (error) {
            notyf.error('Không thể gửi mã xác nhận, vui lòng thử lại');
        } finally {
            setLoading(false);
        }
    };

    // Reset mật khẩu
    const resetUserPassword = async () => {
        if (!otp) {
            notyf.error('Vui lòng nhập mã OTP hợp lệ');
            return;
        }
        if (formState.newPassword !== formState.confirmPassword) {
            notyf.error('Mật khẩu xác nhận không khớp');
            return;
        }

        setLoading(true);
        try {
            const payload = { otp: formState.otp, email: formState.email, newPassword: formState.newPassword };
            await dispatch(resetPassword(payload)).unwrap();
            notyf.success('Mật khẩu đã được cập nhật thành công');
            handleClose();
        } catch (error) {
            notyf.error('Không thể đặt mật khẩu mới, vui lòng thử lại');
        } finally {
            setLoading(false);
        }
    };

    // Xử lý bước tiếp theo
    const handleNextStep = async () => {
        if (step === 1) {
            await sendOtp();
        } else if (step === 2) {
            await resetUserPassword();
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            PaperProps={{
                component: 'form',
                onSubmit: handleNextStep,
            }}
        >
            <DialogTitle>{step === 1 ? 'Nhập email khôi phục' : 'Đặt mật khẩu mới'}</DialogTitle>
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
                {step === 1 ? (
                    <>
                        <DialogContentText>Nhập địa chỉ email để khôi phục tài khoản của bạn.</DialogContentText>
                        <OutlinedInput
                            autoFocus
                            required
                            margin="dense"
                            id="email"
                            name="email"
                            placeholder="abc@abc.com"
                            type="email"
                            fullWidth
                            value={formState.email}
                            onChange={handleChange}
                        />
                    </>
                ) : (
                    <>
                        <DialogContentText>Nhập mã OTP và mật khẩu mới của bạn.</DialogContentText>
                        <OutlinedInput
                            autoFocus
                            required
                            margin="dense"
                            id="otp"
                            name="otp"
                            placeholder="Nhập mã OTP"
                            fullWidth
                            value={formState.otp}
                            onChange={handleChange}
                        />
                        <OutlinedInput
                            required
                            margin="dense"
                            id="new-password"
                            name="newPassword"
                            placeholder="Mật khẩu mới"
                            type="password"
                            fullWidth
                            value={formState.newPassword}
                            onChange={handleChange}
                        />
                        <OutlinedInput
                            required
                            margin="dense"
                            id="confirm-password"
                            name="confirmPassword"
                            placeholder="Xác nhận mật khẩu"
                            type="password"
                            fullWidth
                            value={formState.confirmPassword}
                            onChange={handleChange}
                        />
                    </>
                )}
            </DialogContent>
            <DialogActions sx={{ pb: 3, px: 3 }}>
                <Button onClick={handleClose} disabled={loading}>
                    Hủy
                </Button>
                <Button variant="contained" onClick={handleNextStep} disabled={loading}>
                    {loading ? 'Đang xử lý...' : step === 1 ? 'Tiếp tục' : 'Xác nhận'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

ForgotPassword.propTypes = {
    handleClose: PropTypes.func.isRequired,
    open: PropTypes.bool.isRequired,
};

export default ForgotPassword;
