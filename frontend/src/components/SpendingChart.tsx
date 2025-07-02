import React, { useMemo } from 'react';
import { useCsv } from '../hooks/useCsv';
import type { ItemRow } from '../types';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Box, Typography } from '@mui/material';
import { categorize } from '../utils/categorize';

const SpendingChart: React.FC = () => {
  const { data: items, loading, error } = useCsv<ItemRow>('items_enriched.csv');

  const categoryData = useMemo(() => {
    if (!items.length) return [];

    const categories: { [key: string]: number } = {};

    items.forEach(item => {
      const category = categorize(item.item);
      const cost = Number(item.total_cost);
      if (!categories[category]) {
        categories[category] = 0;
      }
      categories[category] += cost;
    });

    return Object.keys(categories).map(name => ({
      name,
      value: parseFloat(categories[name].toFixed(2)),
    }));
  }, [items]);

  if (loading) return <p>Loading chart...</p>;
  if (error) return <p>Error loading chart data: {error.message}</p>;

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

  return (
    <Box sx={{ mt: 4, width: '100%', height: 400 }}>
      <Typography variant="h4" component="h2" gutterBottom>
        Spending by Category
      </Typography>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={categoryData}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={150}
            fill="#8884d8"
            dataKey="value"
            nameKey="name"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
            {categoryData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default SpendingChart; 