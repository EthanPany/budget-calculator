import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { EnrichedItem } from '../types';
import { Chip, Tooltip, Typography, Box, useTheme } from '@mui/material';

interface ItemsTableProps {
  data: EnrichedItem[];
}

const ItemsTable = ({ data }: ItemsTableProps) => {
  const theme = useTheme();

  if (!data || data.length === 0) {
    return <Typography>No item data to display.</Typography>;
  }

  const columns: GridColDef<EnrichedItem>[] = [
    {
      field: 'item',
      headerName: 'Item',
      flex: 2,
      minWidth: 150,
      renderCell: params => (
        <Tooltip title={params.value} placement="top-start">
          <Typography variant="body2" noWrap>
            {params.value}
          </Typography>
        </Tooltip>
      ),
    },
    {
      field: 'totalCost',
      headerName: 'Total Cost',
      type: 'number',
      flex: 1,
      minWidth: 100,
      align: 'right',
      headerAlign: 'right',
      renderCell: params => (
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
          ${params.value.toFixed(2)}
        </Typography>
      ),
    },
    {
      field: 'payers',
      headerName: 'Payer(s)',
      flex: 1.5,
      minWidth: 120,
      sortable: false,
      renderCell: params => (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {params.value.map((payer: string) => (
            <Chip key={payer} label={payer} size="small" variant="outlined" />
          ))}
        </Box>
      ),
    },
    {
      field: 'splitters',
      headerName: 'Split Among',
      flex: 2,
      minWidth: 200,
      sortable: false,
      renderCell: params => (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            alignItems: 'center',
            height: '100%',
          }}
        >
          {params.value.map(splitter => (
            <Tooltip
              key={splitter.name}
              title={
                splitter.isPaid
                  ? 'Settled'
                  : `Owes $${params.row.sharePerPerson.toFixed(2)}`
              }
            >
              <Typography
                component="span"
                variant="body2"
                sx={{
                  textDecoration: splitter.isPaid ? 'line-through' : 'none',
                  color: splitter.isPaid
                    ? theme.palette.text.disabled
                    : theme.palette.text.primary,
                  fontStyle: splitter.isPaid ? 'italic' : 'normal',
                }}
              >
                {splitter.name}
              </Typography>
            </Tooltip>
          ))}
        </Box>
      ),
    },
  ];

  return (
    <>
      <Typography component="h2" variant="h6" color="primary" gutterBottom>
        All Expenses
      </Typography>
      <Box sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={data}
          columns={columns}
          getRowId={row => row.id}
          initialState={{
            sorting: {
              sortModel: [{ field: 'totalCost', sort: 'desc' }],
            },
            pagination: {
                paginationModel: { pageSize: 10, page: 0 },
            }
          }}
          pageSizeOptions={[10, 25, 50]}
          sx={{
            '& .MuiDataGrid-row:hover': {
              backgroundColor: theme.palette.action.hover,
            },
          }}
        />
      </Box>
    </>
  );
};

export default ItemsTable; 