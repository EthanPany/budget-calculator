import React from 'react';
import { useCsv } from '../hooks/useCsv';
import type { Balance } from '../types';
import { Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';

const columns: GridColDef[] = [
  { field: 'name', headerName: 'Name', width: 150 },
  { field: 'net_balance', headerName: 'Net Balance', type: 'number', width: 150 },
];

const BalancesTable: React.FC = () => {
  const { data, loading, error } = useCsv<Balance>('balances.csv');

  if (loading) return <p>Loading table...</p>;
  if (error) return <p>Error loading table data: {error.message}</p>;

  // Ensure every row has a unique 'id'
  const rows = data.map((row, index) => ({
    ...row,
    id: row.id || index,
  }));

  return (
    <div style={{ height: 400, width: '100%' }}>
      <Typography variant="h4" component="h2" gutterBottom>
        Balances
      </Typography>
      <DataGrid
        rows={rows}
        columns={columns}
        pageSizeOptions={[5, 10]}
      />
    </div>
  );
};

export default BalancesTable;

