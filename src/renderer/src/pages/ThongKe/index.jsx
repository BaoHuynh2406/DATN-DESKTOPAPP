import React, { useState } from 'react';
import { Box, Paper } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

import InvoiceCard from './InvoiceCard';
import RevenueCard from './RevenueCard';
import TopSellingProducts from './TopSellingProducts';
import SapHetHangCard from './SapHetHangCard';
import ExpiryLessThan30Days from './ExpiryLessThan30Days';

function Dashboard() {
    const calculateGrowth = (today, yesterday) => {
        return yesterday > 0 ? (((today - yesterday) / yesterday) * 100).toFixed(1) : '0';
    };

    const renderArrow = (growth) => {
        return growth > 0 ? <TrendingUpIcon color="success" /> : <TrendingDownIcon color="error" />;
    };

    const growthStyle = (growth) => ({
        color: growth > 0 ? '#28a745' : growth < 0 ? '#dc3545' : '#6c757d',
        fontWeight: 'bold',
        fontSize: '1.2rem',
    });

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    return (
        <Box
            bgcolor="#f4f6f8"
            sx={{
                height: '100%',
                width: 'auto',
                overflow: 'auto',
                padding: 5,
            }}
        >
            <Box display="flex" flexWrap="wrap" gap={3} mb={4}>
                <InvoiceCard />
                {/* <CustomerCard /> */}
                <RevenueCard />
            </Box>

            <Box display="flex" flexWrap="wrap" marginBottom={3} gap={3}>
                <TopSellingProducts />
            </Box>

            <Box display="flex" flexWrap="wrap" gap={3}>
                <SapHetHangCard />
                <ExpiryLessThan30Days /> 
            </Box>
        </Box>
    );
}

export default Dashboard;
