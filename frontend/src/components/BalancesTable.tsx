import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Box,
} from '@mui/material';
import { Balance } from '../types';

interface BalancesTableProps {
  data: Balance[];
}

const BalancesTable = ({ data }: BalancesTableProps) => {
  if (!data || data.length === 0) {
    return <Typography>No balance data to display.</Typography>;
  }

  return (
    <>
      <Typography component="h2" variant="h6" color="primary" gutterBottom>
        Net Balances
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Person</TableCell>
            <TableCell align="right">Net Balance</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map(row => (
            <TableRow key={row.name}>
              <TableCell>{row.name}</TableCell>
              <TableCell align="right">
                <Typography
                  variant="body2"
                  color={row.netBalance >= 0 ? 'success.main' : 'error.main'}
                  sx={{ fontWeight: 'bold' }}
                >
                  {row.netBalance >= 0 ? '+' : ''}
                  {row.netBalance.toFixed(2)}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
};

export default BalancesTable;

