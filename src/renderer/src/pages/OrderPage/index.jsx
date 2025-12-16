import { Box } from '@mui/material';
import InvoiceItemList from './InvoiceItemList';
import ProductItemList from './ProductItemList';
import { useEffect, useState } from 'react';
import Payment from './Payment';
import ScanQR from './ScanQR';
import { useSearchParams } from 'react-router-dom';

function OrderPage() {
    const [isPayment, setIsPayment] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const [quickMode, setQuickMode] = useState(searchParams.get('quickMode') === 'true' || false);

    useEffect(() => {
        setQuickMode(searchParams.get('quickMode') === 'true');
    }, [searchParams]);
    return (
        <Box
            display="flex"
            sx={{
                backgroundColor: '#EDEEF1',
                height: '100%',
                overflow: 'hidden',
            }}
        >
            {/* Cột 1 */}
            <Box flex={6}>
                <InvoiceItemList />
            </Box>

            {/* Cột 2 */}
            <Box flex={6}>
                {quickMode ? (
                    isPayment ? (
                        <Payment handleSetPayment={setIsPayment} />
                    ) : (
                        <ScanQR handleSetPayment={setIsPayment} />
                    )
                ) : isPayment ? (
                    <Payment handleSetPayment={setIsPayment} />
                ) : (
                    <ProductItemList handleSetPayment={setIsPayment} />
                )}
            </Box>
        </Box>
    );
}

export default OrderPage;
