import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, MenuItem, Select, FormControl, InputLabel, Button } from '@mui/material';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { axiosSecure } from '@/config/axiosInstance';
import { useDispatch, useSelector } from 'react-redux';
import { addItemToInvoiceAsync } from '@/redux/HoaDon/HoaDonSlice';

function ScanQR({ handleSetPayment }) {
    const [message, setMessage] = useState('');
    const [beep] = useState(new Audio('src/assets/beep.mp3')); // Đường dẫn file âm thanh
    const [devices, setDevices] = useState([]); // Danh sách camera
    const [selectedDevice, setSelectedDevice] = useState(''); // Camera được chọn
    const [codeReader] = useState(new BrowserMultiFormatReader()); // Tạo mã đọc QR
    const [barcodeArea, setBarcodeArea] = useState(null); // Vùng mã barcode được phát hiện

    const isScanning = useRef(true);

    const dispatch = useDispatch();
    const { data, selectIndex } = useSelector((state) => state.HoaDon);

    useEffect(() => {
        async function getDevices() {
            const videoDevices = await BrowserMultiFormatReader.listVideoInputDevices();
            setDevices(videoDevices); // Cập nhật danh sách thiết bị
            if (videoDevices.length > 0) {
                setSelectedDevice(videoDevices[0].deviceId); // Chọn mặc định thiết bị đầu tiên
            }
        }
        getDevices();
    }, []);

    //Quét mã
    useEffect(() => {
        if (selectedDevice) {
            codeReader.decodeFromVideoDevice(selectedDevice, 'video', (result, err) => {
                if (result && isScanning.current) {
                    isScanning.current = false;
                    setMessage(result.getText()); // Lưu mã quét được
                    beep.play(); // Phát âm thanh

                    // Lấy thông tin BoundingBox nếu có
                    const points = result.getResultPoints();

                    const topLeft = points?.[0];
                    const bottomRight = points?.[1];

                    if (topLeft && bottomRight) {
                        const videoElement = document.getElementById('video');

                        // Lấy kích thước thực tế và kích thước hiển thị của video
                        const videoWidth = videoElement.videoWidth; // Kích thước thực tế
                        const videoHeight = videoElement.videoHeight;
                        const displayWidth = videoElement.offsetWidth; // Kích thước hiển thị (300px)
                        const displayHeight = videoElement.offsetHeight; // Kích thước hiển thị (280px)

                        // Tính tỷ lệ co theo chiều ngang và chiều dọc
                        const scaleX = displayWidth / videoWidth;
                        const scaleY = displayHeight / videoHeight;

                        const barcodeW = Math.abs(bottomRight.getX() - topLeft.getX()) * scaleX * 1.5;

                        // Chuyển đổi tọa độ từ kích thước thực tế sang kích thước hiển thị
                        setBarcodeArea({
                            x: topLeft.getX() * scaleX * 0.8,
                            y: topLeft.getY() * scaleY * 0.8,
                            width: barcodeW,
                            height: barcodeW * 0.3,
                        });
                    }

                    addProductByBarcode(result.getText());
                }
                if (err) {
                    setBarcodeArea(null);
                }
            });
        }

        return () => {};
    }, [selectedDevice, isScanning]);

    const addProductByBarcode = async (barcode) => {
        try {
            const p = await axiosSecure.get(`/api/product/barcode/${barcode}`);
            const id = p.data.data.productId;
            await dispatch(addItemToInvoiceAsync({ invoiceId: data[selectIndex].invoiceId, productId: id }));
            setMessage('Thêm sản phẩm thành công!');
        } catch (e) {
            setMessage('Sản phẩm này chưa có trong DB');
        } finally {
            // Đặt trạng thái quét trở lại sau 1 giây
            setTimeout(() => {
                setMessage('');
                isScanning.current = true;
            }, 2000);
        }
    };

    return (
        <Box
            sx={{
                position: 'relative',
                width: '100%',
                height: '-webkit-fill-available',
                backgroundColor: 'white',
                borderRadius: '20px',
                margin: '10px',
                boxShadow: 'rgba(100, 100, 111, 0.2) 0px 7px 29px 0px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 20px',
            }}
        >
            {/* Combobox chọn camera */}
            <FormControl fullWidth sx={{ marginBottom: 2 }}>
                <Typography sx={{ marginBottom: 1 }}>Chọn camera</Typography>
                <Select
                    labelId="camera-select-label"
                    value={selectedDevice}
                    onChange={(e) => setSelectedDevice(e.target.value)}
                >
                    {devices.map((device) => (
                        <MenuItem key={device.deviceId} value={device.deviceId}>
                            {device.label || `Camera ${device.deviceId}`}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            {/* Video element và overlay */}
            <Box
                sx={{
                    position: 'relative',
                    width: '300px',
                    height: '280px',
                    borderRadius: '10px',
                    overflow: 'visible',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <video
                    id="video"
                    style={{
                        width: '300px',
                        height: '280px',
                        borderRadius: '10px',
                        objectFit: 'cover',
                        border: '2px solid rgb(29, 33, 46)',
                    }}
                />
                {/* Vùng mask */}
                {barcodeArea && (
                    <Box
                        sx={{
                            position: 'absolute',
                            top: `${barcodeArea.y}px`,
                            left: `${barcodeArea.x}px`,
                            width: `${barcodeArea.width}px`,
                            height: `${barcodeArea.height}px`,
                            backgroundColor: 'rgb(55 125 87 / 19%)',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            borderRadius: '5px',
                            pointerEvents: 'none',
                            border: '3px solid rgb(42 87 22)',
                        }}
                    />
                )}
                {/* Overlay với thanh đỏ */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 10,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        pointerEvents: 'none',
                    }}
                >
                    <Box
                        sx={{
                            width: '100%',
                            height: '4px',
                            backgroundColor: 'red',
                            borderRadius: '10px',
                            animation: 'scanline 3s infinite ease-in-out',
                            background:
                                'linear-gradient(90deg, rgba(255,0,0,0) 0%, rgba(255,0,0,1) 50%, rgba(255,0,0,0) 100%)',
                            filter: 'brightness(1.5)',
                        }}
                    />
                </Box>
            </Box>

            {/* Hiển thị mã quét được */}
            <Typography variant="h6" sx={{ marginTop: 2, color: 'gray' }}>
                {message ? message : 'Đang chờ quét mã...'}
            </Typography>
            <Button
                onClick={() => {
                    handleSetPayment(true);
                }}
                variant="contained"
                color="primary"
                fullWidth
            >
                Thanh toán
            </Button>

            {/* CSS cho hiệu ứng scanline */}
            <style>
                {`
                    @keyframes scanline {
                        0% {
                            filter: brightness(1.2);
                            transform: translateY(-140px);
                        }
                        50% {
                            filter: brightness(1.5); 
                            transform: translateY(140px);
                        }
                        100% {
                             filter: brightness(1.2);
                            transform: translateY(-140px);
                        }
                    }
                `}
            </style>
        </Box>
    );
}

export default ScanQR;
