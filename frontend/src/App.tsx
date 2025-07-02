import React from 'react';
import BalancesTable from './components/BalancesTable';
import ItemsTable from './components/ItemsTable';
import BalancesChart from './components/BalancesChart';
import SpendingChart from './components/SpendingChart';
import { Container, Typography, Grid, createTheme, ThemeProvider, CssBaseline, Box } from '@mui/material';
import ScrollToTop from './components/ScrollToTop';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
  },
});

const App: React.FC = () => {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h2" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
          Trip Balancer Dashboard
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2 }}>
              <BalancesTable />
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2 }}>
              <BalancesChart />
            </Box>
          </Grid>
          <Grid item xs={12}>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2 }}>
              <SpendingChart />
            </Box>
          </Grid>
          <Grid item xs={12}>
            <Box sx={{ p: 3, bgcolor: 'background.paper', borderRadius: 2 }}>
              <ItemsTable />
            </Box>
          </Grid>
        </Grid>
        <ScrollToTop />
      </Container>
    </ThemeProvider>
  );
}

export default App;
