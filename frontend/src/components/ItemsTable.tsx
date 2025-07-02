import React, { useMemo } from 'react';
import { useCsv } from '../hooks/useCsv';
import type { ItemRow, BalanceRow } from '../types';
import { Box, Typography, Chip } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';
import { scaleLinear } from 'd3-scale';
import { categorize } from '../utils/categorize';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUtensils, faHotel, faCar, faSailboat, faQuestionCircle } from '@fortawesome/free-solid-svg-icons';
import { faUser, faUserAstronaut, faUserSecret, faUserNinja, faUserTie } from '@fortawesome/free-solid-svg-icons';

const categoryIcons = {
  'Food & Dining': faUtensils,
  'Lodging': faHotel,
  'Transport': faCar,
  'Activity': faSailboat,
  'Miscellaneous': faQuestionCircle,
};

const personConfig: { [key: string]: { icon: any; color: string } } = {
  'ethan pan': { icon: faUser, color: '#FFDDC1' },
  'zac liu': { icon: faUserAstronaut, color: '#D4F1F4' },
  'jack zhang': { icon: faUserSecret, color: '#F0E68C' },
  'carl he': { icon: faUserNinja, color: '#C1FFC1' },
  'betty he': { icon: faUserTie, color: '#E6E6FA' },
};

// Helper to normalize names for consistent matching
const normalizeName = (name: string) => name.trim().toLowerCase();

const ItemsTable: React.FC = () => {
  const { data: items, loading: itemsLoading, error: itemsError } = useCsv<ItemRow>('items_enriched.csv');
  const { data: balances, loading: balancesLoading, error: balancesError } = useCsv<BalanceRow>('balances.csv');

  const { columns, rows } = useMemo(() => {
    const validItems = items.filter(i => i && i.item);
    const validBalances = balances.filter(b => b && b.name);

    if (!validBalances.length || !validItems.length) {
      return { columns: [], rows: [] };
    }

    const costs = validItems.map(i => Number(i.total_cost));
    const minCost = Math.min(...costs);
    const maxCost = Math.max(...costs);

    const colorScale = scaleLinear<string>()
      .domain([minCost, maxCost])
      .range(['#ffffcc', '#ff4444']);

    const peopleMapping = validBalances.reduce((acc, b) => ({ ...acc, [normalizeName(b.name)]: b.name }), {} as { [key: string]: string });
    const people = Object.values(peopleMapping);
    const runningBalances: { [key: string]: number } = people.reduce((acc, person) => ({ ...acc, [normalizeName(person)]: 0 }), {});

    const processedRows = validItems.map((item, index) => {
      const payers = (item.payers || '').split(',').map(normalizeName).filter(Boolean);
      const splitters = (item.splitters || '').split(',').map(normalizeName).filter(Boolean);
      const cost = Number(item.total_cost);
      
      if (splitters.length > 0) {
        const share = cost / splitters.length;
        splitters.forEach(p => { if(runningBalances.hasOwnProperty(p)) runningBalances[p] -= share; });
      }
      
      if (payers.length > 0) {
        const credit = cost / payers.length;
        payers.forEach(p => { if(runningBalances.hasOwnProperty(p)) runningBalances[p] += credit; });
      }
      
      const displayBalances: { [key: string]: string } = {};
      for (const p of people) {
          displayBalances[p] = runningBalances[normalizeName(p)].toFixed(2);
      }

      return {
        id: index,
        ...item,
        ...displayBalances
      };
    });

    const baseColumns: GridColDef[] = [
      {
        field: 'rowNumber',
        headerName: '#',
        renderCell: (params) => params.api.getSortedRowIds().indexOf(params.id) + 1,
        width: 50,
      },
      {
        field: 'item',
        headerName: 'Item',
        width: 250,
        sortable: false,
        renderCell: (params) => (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <FontAwesomeIcon icon={categoryIcons[categorize(params.value)] || faQuestionCircle} style={{ marginRight: '8px' }} />
            {params.value}
          </Box>
        ),
      },
      { 
        field: 'total_cost', 
        headerName: 'Cost', 
        type: 'number', 
        width: 100,
        renderCell: params => (
          <Box sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colorScale(Number(params.value)),
            fontWeight: 'bold',
          }}>
            {Number(params.value).toFixed(2)}
          </Box>
        )
      },
      { 
        field: 'splitters', 
        headerName: 'Split By', 
        width: 250,
        sortable: false,
        renderCell: params => {
          const splitters = (params.value || '').split(',').filter(Boolean);
          return (
            <Box>
              <Typography variant="body2">{splitters.length} People</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {splitters.map((name: string) => {
                  const config = personConfig[normalizeName(name)];
                  return (
                    <Chip 
                      key={name}
                      icon={config ? <FontAwesomeIcon icon={config.icon} /> : undefined}
                      label={name} 
                      size="small" 
                      sx={{ backgroundColor: config ? config.color : undefined }}
                    />
                  );
                })}
              </Box>
            </Box>
          );
        }
      },
      { 
        field: 'payers', 
        headerName: 'Paid By', 
        width: 250,
        sortable: false,
        renderCell: params => {
          const payers = (params.value || '').split(',').filter(Boolean);
          return (
            <Box>
              <Typography variant="body2">{payers.length} People</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {payers.map((name: string) => {
                  const config = personConfig[normalizeName(name)];
                  return (
                    <Chip 
                      key={name}
                      icon={config ? <FontAwesomeIcon icon={config.icon} /> : undefined}
                      label={name} 
                      size="small" 
                      sx={{ backgroundColor: config ? config.color : undefined }}
                    />
                  );
                })}
              </Box>
            </Box>
          );
        }
      },
    ];

    const peopleColumns: GridColDef[] = people.map(person => ({
      field: person,
      headerName: `${person}'s Balance`,
      type: 'number',
      width: 150,
      renderCell: params => (
        <Typography color={params.value >= 0 ? 'green' : 'red'}>
          {Number(params.value).toFixed(2)}
        </Typography>
      )
    }));

    return { columns: [...baseColumns, ...peopleColumns], rows: processedRows };
  }, [items, balances]);

  if (itemsLoading || balancesLoading) return <p>Loading items...</p>;
  if (itemsError) return <p>Error loading items: {itemsError.message}</p>;
  if (balancesError) return <p>Error loading balances: {balancesError.message}</p>;

  return (
    <Box sx={{ height: 'auto', width: '100%' }}>
      <Typography variant="h4" component="h2" gutterBottom>
        Items
      </Typography>
      <Box sx={{ height: '500vh', width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          pageSizeOptions={[10, 25, 50, 100]}
          initialState={{
            pagination: {
              paginationModel: { pageSize: 100, page: 0 },
            },
          }}
          rowHeight={80}
          disableColumnFilter={false}
          disableRowSelectionOnClick
        />
      </Box>
    </Box>
  );
};

export default ItemsTable;

