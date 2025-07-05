import React from 'react';
import { useData } from '../contexts/DataContext';
import type { Balance } from '../types';
import { Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';

const columns: GridColDef[] = [
  { field: 'name', headerName: 'Name', flex: 1 },
  { field: 'net_balance', headerName: 'Net Balance', type: 'number', flex: 1 },
];

const BalancesTable: React.FC = () => {
  const { balances, loading, error } = useData();

  if (loading) return <p>Calculating balances...</p>;
  if (error) return <p>Error calculating balances: {error}</p>;

  // Ensure every row has a unique 'id'
  const rows = balances.map((row, index) => ({
    ...row,
    id: row.name || index,
  }));

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <DataGrid
        rows={rows}
        columns={columns}
        pageSizeOptions={[10, 25, 50]}
        autoHeight
      />
    </div>
  );
};

export default BalancesTable;

