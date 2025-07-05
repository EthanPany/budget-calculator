import React from 'react';
import { useCsv } from '../hooks/useCsv';
import type { Item } from '../types';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Typography } from '@mui/material';
import { categorize } from '../utils/categorize';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

const SpendingChart: React.FC = () => {
  const { data, loading, error } = useCsv<Item>('items_enriched.csv');

  const chartData = React.useMemo(() => {
    if (!data || data.length === 0) return [];

    const spendingByCategory = data.reduce((acc, item) => {
      if (!item || !item.item) return acc;
      const category = categorize(String(item.item));
      const cost = Number(item.total_cost);
      if (!isNaN(cost)) {
        acc[category] = (acc[category] || 0) + cost;
      }
      return acc;
    }, {} as { [key: string]: number });

    const totalSpending = Object.values(spendingByCategory).reduce((acc, value) => acc + value, 0);

    return Object.entries(spendingByCategory).map(([name, value]) => ({
      name,
      value,
      percent: totalSpending > 0 ? ((value / totalSpending) * 100).toFixed(2) : "0.00"
    }));
  }, [data]);

  if (loading) return <p>Loading chart...</p>;
  if (error) return <p>Error loading chart data: {error.message}</p>;

  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent === undefined) {
      return null;
    }
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
        {`${percent}%`}
      </text>
    );
  };

  return (
    <>
      <Typography variant="h4" component="h2" gutterBottom>
        Spending by Category
      </Typography>
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderCustomizedLabel}
            outerRadius={150}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((_entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number, _name: string, entry: any) => `${entry.payload.name}: $${value.toFixed(2)} (${entry.payload.percent}%)`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </>
  );
};

export default SpendingChart; 