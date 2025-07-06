import React from 'react';
import { useData } from '../contexts/DataContext';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { categorize } from '../utils/categorize';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUtensils, faHotel, faCar, faSailboat, faQuestionCircle } from '@fortawesome/free-solid-svg-icons';
import { Box, Typography } from '@mui/material';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

// Category icons mapping
const categoryIcons = {
  'Food & Dining': faUtensils,
  'Lodging': faHotel,
  'Transport': faCar,
  'Activity': faSailboat,
  'Miscellaneous': faQuestionCircle,
};

// Custom legend component with icons
const CustomLegend = ({ payload }: any) => {
  if (!payload || !payload.length) return null;
  
  return (
    <Box sx={{ 
      display: 'flex', 
      flexWrap: 'wrap', 
      justifyContent: 'center', 
      gap: 2, 
      mt: 2,
      px: 2
    }}>
      {payload.map((entry: any, index: number) => (
        <Box
          key={`legend-${index}`}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1,
            py: 0.5,
            borderRadius: 1,
            backgroundColor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Box
            sx={{
              width: 12,
              height: 12,
              backgroundColor: entry.color,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <FontAwesomeIcon 
              icon={categoryIcons[entry.value as keyof typeof categoryIcons] || faQuestionCircle} 
              style={{ 
                color: 'white', 
                fontSize: '8px' 
              }} 
            />
          </Box>
          <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
            {entry.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};

const SpendingChart: React.FC = () => {
  const { enrichedItems, loading, error } = useData();

  const chartData = React.useMemo(() => {
    if (!enrichedItems || enrichedItems.length === 0) return [];

    const spendingByCategory = enrichedItems.reduce((acc, item) => {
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
      percent: totalSpending > 0 ? ((value / totalSpending) * 100).toFixed(0) : "0"
    }));
  }, [enrichedItems]);

  if (loading) return <p>Loading chart...</p>;
  if (error) return <p>Error loading chart data: {error}</p>;

  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent === undefined || percent === "0") {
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
        <Tooltip formatter={(value: number, name: string, entry: any) => `${name}: $${value.toFixed(2)} (${entry.payload.percent}%)`} />
        <Legend content={<CustomLegend />} />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default SpendingChart; 