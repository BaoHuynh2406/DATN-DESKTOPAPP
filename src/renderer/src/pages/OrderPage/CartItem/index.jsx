import React, { useState, useEffect } from 'react';
import { Box, IconButton, Typography, TextField, Grid } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import MoreVertIcon from '@mui/icons-material/MoreVert';

const CartItem = ({ item, isFirst, onIncrease, onDecrease, onDelete, stt, onQuantityChange, onUpdateQuantity }) => {
    const [quantity, setQuantity] = useState(item.quantity);
    const [total, setTotal] = useState(item.unitPrice * item.quantity);

    useEffect(() => {
        setQuantity(item.quantity);
        setTotal(item.unitPrice * item.quantity);
    }, [item]);

    const handleQuantityChange = (event) => {
        const value = event.target.value;
        if (value === '' || (+value > 0 && Number.isInteger(+value))) {
            setQuantity(value);
            if (+value > 0) {
                const newTotal = item.unitPrice * value;
                setTotal(newTotal);
                onQuantityChange(+value, newTotal);
                onUpdateQuantity(item.invoiceItemId, +value, newTotal);
            }
        } else {
            setQuantity(item.quantity); // Maintain previous value if input is invalid
        }
    };

    return (
        <Box
            sx={{
                backgroundColor: 'white',
                padding: 2,
                borderRadius: '15px',
                mb: 1,
                boxShadow: isFirst ? 4 : 1,
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': { boxShadow: 6 },
                height: isFirst ? '80px' : '60px',
                display: 'flex',
                alignItems: 'center',
            }}
        >
            <Grid container spacing={2} alignItems="center" justifyContent="center">
                {/* Delete Button */}
                <Grid item xs={1} style={{ textAlign: 'center' }}>
                    <IconButton onClick={onDelete} aria-label="delete item">
                        <DeleteIcon />
                    </IconButton>
                </Grid>

                {/* Index Number */}
                <Grid item xs={1} style={{ textAlign: 'center' }}>
                    <Typography sx={{ fontWeight: 'bold' }}>{stt}</Typography>
                </Grid>

                {/* Product Name */}
                <Grid item xs={2} style={{ textAlign: 'center' }}>
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: isFirst ? 'bold' : 'normal',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            wordWrap: 'break-word',
                        }}
                    >
                        {item.productName}
                    </Typography>
                </Grid>

                {/* Unit Price */}
                <Grid item xs={2} style={{ textAlign: 'center' }}>
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: isFirst ? 'bold' : 'normal',
                            textAlign: 'center',
                        }}
                    >
                        {item.discountRate > 0 && (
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
                                {item.unitPrice.toLocaleString()}đ
                            </Typography>
                        )}
                        <Typography
                            variant="body2"
                            sx={{
                                fontWeight: isFirst ? 'bold' : 'normal',
                                textAlign: 'center',
                            }}
                        >
                            {(item.unitPrice * (1 - (item.discountRate || 0))).toLocaleString()}đ
                        </Typography>
                    </Typography>
                </Grid>

                {/* Quantity Controls */}
                <Grid item xs={3} style={{ textAlign: 'center' }}>
                    <Box display="flex" alignItems="center" justifyContent="center">
                        <IconButton onClick={onDecrease}>
                            <RemoveIcon />
                        </IconButton>
                        <TextField
                            value={quantity}
                            onChange={handleQuantityChange}
                            variant="outlined"
                            size="small"
                            inputProps={{ min: 1, style: { textAlign: 'center' } }}
                            sx={{ width: 60, mx: 1 }}
                        />
                        <IconButton onClick={onIncrease}>
                            <AddIcon />
                        </IconButton>
                    </Box>
                </Grid>

                {/* Total Price */}
                <Grid item xs={2} style={{ textAlign: 'center' }}>
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: isFirst ? 'bold' : 'normal',
                            textAlign: 'center',
                        }}
                    >
                        {(item.quantity * (item.unitPrice * (1 - (item.discountRate || 0)))).toLocaleString()}đ
                    </Typography>
                </Grid>

                {/* More Options */}
                <Grid item xs={1} style={{ textAlign: 'center' }}>
                    <IconButton>
                        <MoreVertIcon />
                    </IconButton>
                </Grid>
            </Grid>
        </Box>
    );
};

export default CartItem;
