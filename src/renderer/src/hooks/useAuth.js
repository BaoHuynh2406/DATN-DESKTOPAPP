// src/hooks/useAuth.js
import { useSelector } from 'react-redux';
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

export const useAuth = () => {
    const { data } = useSelector((state) => state.UserCurrent);

    const isAuthenticated = async () => {
        // Check if token exists
        if (!localStorage.getItem('token')) {
            const result = await Swal.fire({
                icon: 'warning',
                title: 'Bạn chưa đăng nhập!',
                showCancelButton: false,
                confirmButtonText: 'OK',
                allowOutsideClick: false,
            });
            return false;
        }

        // Check if user has valid role
        if (data) {
            if (data.role.roleId !== 'ADMIN' && data.role.roleId !== 'CS') {
                const result = await Swal.fire({
                    icon: 'error',
                    title: 'Bạn không có quyền đăng nhập!',
                    showCancelButton: false,
                    confirmButtonText: 'OK',
                    allowOutsideClick: false,
                });
                return false;
            }
        }

        return true;
    };

    return { isAuthenticated };
};
