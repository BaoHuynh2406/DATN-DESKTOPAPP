import { Box } from '@mui/material';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

function DefaultLayout({ children }) {
    return (
        <>
            <Box
                sx={{
                    overflow: 'hidden',
                    maxHeight: '100vh',
                }}
                display="flex"
                flexDirection="column"
                justifyContent="space-between"
                height="100vh"
            >
                <Header isOrderLayout={false} />
                {children}
                <Footer isOrderLayout={false} />
            </Box>
        </>
    );
}

export default DefaultLayout;
