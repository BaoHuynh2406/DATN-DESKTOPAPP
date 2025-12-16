import { useEffect, useState } from 'react';
import { Box, TextField, InputAdornment, IconButton, Button, Pagination, Typography, Grid } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import ProductItem from './ProductItem';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { fetchProductsAvailableAsync, seachProduct } from '@/redux/Product/ProductSlice';

const ProductList = ({ handleSetPayment }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const dispatch = useDispatch();

    const products = useSelector((state) => state.Products.data);
    const loading = useSelector((state) => state.Products.loading);
    const error = useSelector((state) => state.Products.error);

    useEffect(() => {
        dispatch(fetchProductsAvailableAsync({ page, size: 15 }));
    }, [dispatch, page]);

    const handleSearch = (event) => {
        setSearchTerm(event.target.value);
        dispatch(seachProduct({ keyword: event.target.value, page, size: 15 }));
    };

    const handleClearSearch = () => {
        setSearchTerm('');
        dispatch(seachProduct({ keyword: '', page, size: 15 }));
    };

    const handleChangePagination = (event, value) => {
        setPage(value);
    };

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(12, 1fr)', // 12 cột
                gridTemplateRows: 'repeat(1, 1fr) repeat(10, 1fr) repeat(1, 1fr)', // 2 hàng đầu cho thanh tìm kiếm, 8 hàng cho sản phẩm, 2 hàng cho nút thanh toán
                height: ' -webkit-fill-available', // Chiếm toàn bộ chiều cao của màn hình
                width: 'auto', // Chiếm toàn bộ chiều rộng của màn hình
                gap: 0,
                backgroundColor: 'white',
                borderRadius: '20px',
                margin: '10px',
                boxShadow: 'rgba(100, 100, 111, 0.2) 0px 7px 29px 0px',
                overflow: 'visible',
            }}
        >
            {/* Phần thanh tìm kiếm */}
            <Box
                sx={{
                    gridColumn: 'span 12',
                    gridRow: 'span 1',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 20px',
                }}
            >
                <TextField
                    value={searchTerm}
                    onChange={handleSearch}
                    placeholder="Tìm kiếm sản phẩm"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                        endAdornment: searchTerm && (
                            <InputAdornment position="end">
                                <IconButton onClick={handleClearSearch}>
                                    <ClearIcon />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                    sx={{
                        backgroundColor: 'white',
                        borderRadius: '5px',
                        maxWidth: '800px',
                    }}
                />
            </Box>

            {/* Phần danh sách sản phẩm */}
            <Box
                sx={{
                    gridColumn: 'span 12',
                    gridRow: 'span 10',
                    backgroundColor: '#FFF',
                    padding: '10px',
                    overflowY: 'auto',
                    marginLeft: '40px',
                }}
            >
                <Grid container spacing={2}>
                    {' '}
                    {/* Sử dụng Grid để chia hàng và cột */}
                    {loading ? (
                        <Typography>Loading...</Typography>
                    ) : error ? (
                        <Typography color="error">Error: {error}</Typography>
                    ) : (
                        products?.data?.map((item) => (
                            <Grid
                                item
                                xs={12}
                                sm={6}
                                md={4}
                                key={item.productId}
                                sx={{
                                    padding: '16px',
                                    borderRadius: '8px',
                                    marginLeft: '-10px',
                                }}
                            >
                                <ProductItem product={item} />
                            </Grid>
                        ))
                    )}
                </Grid>
            </Box>

            {/* Phần nút thanh toán */}
            <Box
                sx={{
                    gridColumn: 'span 12',
                    gridRow: 'span 1',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 20px',
                }}
            >
                <Pagination
                    sx={{
                        minWidth: '260px',
                    }}
                    count={products?.totalPages || 0}
                    color="primary"
                    onChange={handleChangePagination}
                    siblingCount={0}
                />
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
            </Box>
        </Box>
    );
};

export default ProductList;
