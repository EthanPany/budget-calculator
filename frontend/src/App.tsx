import React from 'react';
import BalancesTable from './components/BalancesTable';
import ItemsTable from './components/ItemsTable';
import BalancesChart from './components/BalancesChart';
import SpendingChart from './components/SpendingChart';
import { Container, Typography, Grid, Box, CssBaseline } from '@mui/material';
import ScrollToTop from './components/ScrollToTop';
import ThemeToggleButton from './components/ThemeToggleButton';

const App: React.FC = () => {
  return (
    <>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h2" component="h1">
            Trip Balancer Dashboard
          </Typography>
          <ThemeToggleButton />
        </Box>
        <Grid container spacing={4}>
          <Grid xs={12} md={4}>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2, height: '100%' }}>
              <BalancesTable />
            </Box>
          </Grid>
          <Grid xs={12} md={4}>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2, height: '100%' }}>
              <BalancesChart />
            </Box>
          </Grid>
          <Grid xs={12} md={4}>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2, height: '100%' }}>
              <SpendingChart />
            </Box>
          </Grid>
          <Grid xs={12}>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2 }}>
              <ItemsTable />
            </Box>
          </Grid>
        </Grid>
        <ScrollToTop />
      </Container>
    </>
  );
}

export default App;
