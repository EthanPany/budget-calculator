import React from 'react';
import BalancesTable from './components/BalancesTable';
import ItemsTable from './components/ItemsTable';
import BalancesChart from './components/BalancesChart';
import SpendingChart from './components/SpendingChart';
import { Container, Typography, Box } from '@mui/material';

const App: React.FC = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h2" component="h1" gutterBottom>
          Trip Balancer Dashboard
        </Typography>
        <BalancesTable />
        <BalancesChart />
        <SpendingChart />
        <ItemsTable />
      </Box>
    </Container>
  );
}

export default App;
