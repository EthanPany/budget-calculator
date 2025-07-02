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
import { EnrichedItem } from '../types';

interface ItemsViewProps {
  data: EnrichedItem[];
}

const ItemsView: React.FC<ItemsViewProps> = ({ data }) => {
  return (
    <TableContainer component={Paper} sx={{ mt: 4 }}>
      <Typography variant="h6" sx={{ p: 2 }}>
        All Items
      </Typography>
      <Table aria-label="items table">
        <TableHead>
          <TableRow>
            <TableCell>Item</TableCell>
            <TableCell align="right">Total Cost</TableCell>
            <TableCell>Paid By</TableCell>
            <TableCell>Split Between</TableCell>
            <TableCell align="right">Cost Per Person</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map(item => (
            <TableRow key={item.id}>
              <TableCell>{item.item}</TableCell>
              <TableCell align="right">{item.totalCost.toFixed(2)}</TableCell>
              <TableCell>{item.paidBy.join(', ')}</TableCell>
              <TableCell>{item.splitBetween.join(', ')}</TableCell>
              <TableCell align="right">{item.costPerPerson.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ItemsView; 