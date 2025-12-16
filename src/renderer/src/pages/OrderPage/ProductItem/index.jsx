import { Badge, Box, Card, CardContent, CardMedia, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { addItemToInvoiceAsync } from '@/redux/HoaDon/HoaDonSlice';

function ProductItem({ product }) {
    // Đảm bảo nhận `product` từ props
    if (!product) return null;

    const dispatch = useDispatch();
    const { data, selectIndex } = useSelector((state) => state.HoaDon);

    const handleClickItem = (id, discountRate = 0) => {
        if (product.isActive === false) return;
        dispatch(
            addItemToInvoiceAsync({
                invoiceId: data[selectIndex].invoiceId,
                productId: id,
                discountRate: discountRate,
            }),
        );
    };

    return (
        <Card
            sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: product.isActive ? 'pointer' : 'not-allowed',
                userSelect: 'none',
                opacity: product.isActive ? 1 : 0.6,
                position: 'relative',
                transition: 'transform 0.2s ease-out', // Thời gian chuyển đổi hiệu ứng
                '&:hover': product.isActive && {
                    transform: 'scale(1.025)',
                },
                '&:active': product.isActive && {
                    transform: 'scale(0.95)',
                },
                border: '1px solid #d8d8d8b5',
            }}
            onClick={() => handleClickItem(product.productId, product.discountRate)}
        >
            {product.inventoryCount <= 10 && product.isActive && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        backgroundColor: 'red',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        zIndex: 2,
                    }}
                >
                    Còn lại {product.inventoryCount}
                </Box>
            )}
            {/* Overlay "Hết hàng" */}
            {!product.isActive && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'rgba(0, 0, 0, 0.6)',
                        backdropFilter: 'blur(2px)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '18px',
                        fontWeight: 'bold',
                        zIndex: 1,
                    }}
                >
                    Hết hàng
                </Box>
            )}

            <CardMedia
                component="img"
                image={product.image}
                alt={product.productName}
                sx={{ height: '160px', objectFit: 'contain' }}
            />

            <CardContent
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    paddingBottom: '10px !important',
                }}
            >
                <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                        fontWeight: 'bold',
                        fontSize: '13px',
                        height: '42px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        wordWrap: 'break-word',
                    }}
                >
                    {product.productName}
                </Typography>

                {product.discountRate > 0 ? (
                    <Box display="flex" alignItems="center">
                        <Typography
                            variant="body2"
                            sx={{
                                fontSize: '14px',
                                fontStyle: 'italic',
                                color: 'red',
                                textDecoration: 'line-through',
                                marginRight: '10px',
                            }}
                        >
                            {product.price.toLocaleString()}đ
                        </Typography>
                        <Typography variant="body2">-{product.discountRate * 100}%</Typography>
                    </Box>
                ) : (
                    <Typography
                        sx={{
                            color: 'transparent',
                        }}
                        variant="body2"
                    >
                        .
                    </Typography>
                )}
                <Typography
                    mt="2px"
                    variant="body2"
                    sx={{ fontSize: '18px', fontWeight: 'bold' }}
                    color="rgba(99, 122, 231, 1)"
                >
                    {Number(product.price * (1 - product.discountRate) || 0).toLocaleString('vi-VN')}đ
                </Typography>
            </CardContent>
        </Card>
    );
}

export default ProductItem;
