import React from 'react';
import { useData } from '../contexts/DataContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const BalancesChart: React.FC = () => {
  const { balances, loading, error } = useData();

  if (loading) return <p>Loading chart...</p>;
  if (error) return <p>Error loading chart data: {error}</p>;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={balances}
        margin={{
          top: 5, right: 30, left: 20, bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="net_balance" name="Net Balance" fill="#8884d8" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default BalancesChart;

