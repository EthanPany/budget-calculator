import React from 'react';
import { useCsv } from '../hooks/useCsv';
import type { BalanceRow } from '../types';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

const BalancesTable: React.FC = () => {
  const { data, loading, error } = useCsv<BalanceRow>('balances.csv');

  if (loading) return <p>Loading balances...</p>;
  if (error) return <p>Error loading balances: {error.message}</p>;

  return (
    <>
      <Typography variant="h4" component="h2" gutterBottom>
        Net Balances
      </Typography>
      <TableContainer>
        <Table sx={{ minWidth: '100%' }} aria-label="balances table">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell align="right">Net Balance</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data
              .filter((row) => row.name)
              .map((row) => (
                <TableRow
                  key={row.name}
                  sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                >
                  <TableCell component="th" scope="row">
                    {row.name}
                  </TableCell>
                  <TableCell align="right">{Number(row.net_balance).toFixed(2)}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
};

export default BalancesTable;

