import React from 'react';
import { useCsv } from '../hooks/useCsv';
import type { BalanceRow } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Typography } from '@mui/material';

const BalancesChart: React.FC = () => {
  const { data, loading, error } = useCsv<BalanceRow>('balances.csv');

  if (loading) return <p>Loading chart...</p>;
  if (error) return <p>Error loading chart data: {error.message}</p>;

  return (
    <>
      <Typography variant="h4" component="h2" gutterBottom>
        Balances Chart
      </Typography>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={data}
          margin={{
            top: 5, right: 30, left: 20, bottom: 5,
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
    </>
  );
};

export default BalancesChart;

