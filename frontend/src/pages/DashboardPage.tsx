import React from 'react';
import BalancesTable from '../components/BalancesTable';
import ItemsTable from '../components/ItemsTable';
import BalancesChart from '../components/BalancesChart';
import SpendingChart from '../components/SpendingChart';
import { Container, Typography, Grid, Box } from '@mui/material';
import ScrollToTop from '../components/ScrollToTop';
import ThemeToggleButton from '../components/ThemeToggleButton';

const DashboardPage: React.FC = () => {
  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h2" component="h1">
          Trip Balancer Dashboard
        </Typography>
        <ThemeToggleButton />
      </Box>
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2, height: '100%' }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Net Balances
            </Typography>
            <BalancesTable />
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2, height: '100%' }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Balances Chart
            </Typography>
            <BalancesChart />
          </Box>
        </Grid>
        <Grid size={12}>
          <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2, height: '100%' }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Spending by Category
            </Typography>
            <SpendingChart />
          </Box>
        </Grid>
        <Grid size={12}>
          <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2 }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Items
            </Typography>
            <ItemsTable />
          </Box>
        </Grid>
      </Grid>
      <ScrollToTop />
    </Container>
  );
}

export default DashboardPage; 