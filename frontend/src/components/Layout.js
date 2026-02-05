import React from 'react';
import { Box, Container } from '@mui/material';
import Header from './common/Header';
import Footer from './common/Footer';

function Layout({ children }) {
  return (
    <Box component="div" sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Box component="header">
        <Header />
      </Box>
      <Container component="main" sx={{ flexGrow: 1, py: 4 }}>
        <Box component="section">
          {children}
        </Box>
      </Container>
      <Footer />
    </Box>
  );
}

export default Layout;
