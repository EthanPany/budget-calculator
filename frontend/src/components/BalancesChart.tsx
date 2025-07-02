import React from 'react';
import { useCsv } from '../hooks/useCsv';
import type { BalanceRow } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Box, Typography } from '@mui/material';

const BalancesChart: React.FC = () => {
  const { data, loading, error } = useCsv<BalanceRow>('balances.csv');

  if (loading) return <p>Loading chart data...</p>;
  if (error) return <p>Error loading chart data: {error.message}</p>;

  const chartData = data.map(row => ({
    ...row,
    net_balance: Number(row.net_balance),
  }));

  return (
    <Box sx={{ mt: 4, height: 400 }}>
       <Typography variant="h4" component="h2" gutterBottom>
        Balances Chart
      </Typography>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="net_balance" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default BalancesChart;

