import React from 'react';
import BalancesTable from '../components/BalancesTable';
import ItemsTable from '../components/ItemsTable';
import BalancesChart from '../components/BalancesChart';
import SpendingChart from '../components/SpendingChart';
import { Container, Typography, Grid, Card, CardContent } from '@mui/material';
import ScrollToTop from '../components/ScrollToTop';
import ThemeToggleButton from '../components/ThemeToggleButton';

const DashboardPage: React.FC = () => {
  return (
    <Container 
      maxWidth={false} 
      sx={{ 
        mt: 4, 
        mb: 4, 
        px: 3, // Add horizontal padding
        maxWidth: '1800px', // Set a larger custom max width
        margin: '0 auto' // Center the container
      }}
    >
      <Grid container spacing={4}>
        <Grid size={12} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h2" component="h1">
            Trip Balancer Dashboard
          </Typography>
          <ThemeToggleButton />
        </Grid>
        
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h5" component="h2" gutterBottom>
                💰 Net Balances
              </Typography>
              <BalancesTable />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h5" component="h2" gutterBottom>
                📊 Balances Chart
              </Typography>
              <BalancesChart />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="h2" gutterBottom>
                🥧 Spending by Category
              </Typography>
              <SpendingChart />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="h2" gutterBottom>
                📋 Items
              </Typography>
              <ItemsTable />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <ScrollToTop />
    </Container>
  );
}

export default DashboardPage; 