import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
} from '@mui/material';
import { Balance } from '../types';

interface BalanceViewProps {
  data: Balance[];
}

const BalanceView: React.FC<BalanceViewProps> = ({ data }) => {
  return (
    <TableContainer component={Paper} sx={{ mt: 4 }}>
      <Typography variant="h6" sx={{ p: 2 }}>
        Balances
      </Typography>
      <Table aria-label="balances table">
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell align="right">Net Balance</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map(balance => (
            <TableRow key={balance.name}>
              <TableCell component="th" scope="row">
                {balance.name}
              </TableCell>
              <TableCell align="right">{balance.netBalance.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default BalanceView; 