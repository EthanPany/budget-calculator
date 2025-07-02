import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Balance } from '../types';
import { Typography } from '@mui/material';

interface BalancesChartProps {
  data: Balance[];
}

const BalancesChart = ({ data }: BalancesChartProps) => {
  if (!data || data.length === 0) {
    return <Typography>No balance data to display.</Typography>;
  }

  const chartData = data.map(item => ({
    name: item.name,
    'Net Balance': item.netBalance,
  }));

  return (
    <>
      <Typography component="h2" variant="h6" color="primary" gutterBottom>
        Net Balances Visualized
      </Typography>
      <ResponsiveContainer width="100%" height={250}>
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
          <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
          <Legend />
          <Bar dataKey="Net Balance" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
    </>
  );
};

export default BalancesChart;

