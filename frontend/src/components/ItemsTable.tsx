import React, { useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { Box, Typography, Chip } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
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

const normalizeName = (name: string) => name.trim().toLowerCase();

interface ProcessedRow {
  id: number;
  item: string;
  total_cost: number;
  splitters: string;
  payers: string;
  share_each: number;
  [key: string]: any; // For dynamic person balance columns
}

const ItemsTable: React.FC = () => {
  const { enrichedItems, balances, loading, error } = useData();

  const { columns, rows } = useMemo(() => {
    if (loading) return { columns: [], rows: [] };
    if (!enrichedItems.length || !balances.length) return { columns: [], rows: [] };

    // Get all unique people from balances
    const people = balances.map(b => b.name);
    
    // Initialize running balances for each person
    const runningBalances: { [key: string]: number } = {};
    people.forEach(person => {
      runningBalances[normalizeName(person)] = 0;
    });

    // Calculate color scale for costs
    const costs = enrichedItems.map(i => i.total_cost);
    const colorScale = scaleLinear<string>()
      .domain([Math.min(...costs), Math.max(...costs)])
      .range(['#ffffcc', '#ff4444']);

    // Process each item to calculate running balances
    const processedRows: ProcessedRow[] = enrichedItems.map((item, index) => {
      const payerName = (item.payers || '').toString().split(',')[0].trim();
      const payer = normalizeName(payerName);
      const splitters = (item.splitters || '').toString().split(',').map(s => s.trim()).filter(Boolean);
      const alreadyPaidPeople = (item.already_paid || '').toString().split(',').map(s => s.trim()).filter(Boolean);
      const cost = Number(item.total_cost);
      
      // Update running balances for this transaction
      if (splitters.length > 0) {
        const share = cost / splitters.length;
        splitters.forEach(splitter => {
          const normalizedSplitter = normalizeName(splitter);
          if (runningBalances.hasOwnProperty(normalizedSplitter)) {
            // Only debit if they haven't already paid
            if (!alreadyPaidPeople.includes(splitter)) {
              runningBalances[normalizedSplitter] -= share;
            }
            // If they already paid, balance doesn't change (stays same)
          }
        });
      }
      
      // Credit the payer
      if (payer && runningBalances.hasOwnProperty(payer)) {
        runningBalances[payer] += cost;
      }
      
      // Create a row with current running balances
      const row: ProcessedRow = {
        id: index,
        item: item.item,
        total_cost: item.total_cost,
        splitters: item.splitters,
        payers: item.payers,
        share_each: item.share_each,
      };

      // Add current balance for each person
      people.forEach(person => {
        const fieldName = `${person.replace(/\s+/g, '')}Balance`; // Remove spaces for field name
        row[fieldName] = runningBalances[normalizeName(person)];
        
        // Add metadata for already paid status
        const alreadyPaidFieldName = `${person.replace(/\s+/g, '')}AlreadyPaid`;
        row[alreadyPaidFieldName] = alreadyPaidPeople.includes(person);
      });

      return row;
    });

    // Define base columns
    const baseColumns: GridColDef<ProcessedRow>[] = [
      {
        field: 'item',
        headerName: 'Item',
        width: 250,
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
        width: 130,
        renderCell: (params) => (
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
        width: 300,
        renderCell: (params) => {
          const splitters = (params.value as string || '').split(',').filter(Boolean);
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
        width: 150,
        renderCell: (params) => {
          const payerName = (params.value as string || '').split(',')[0].trim();
          if (!payerName) return null;
          const config = personConfig[normalizeName(payerName)];
          return (
            <Box>
              <Typography variant="body2">1 Person</Typography>
              <Chip 
                icon={config ? <FontAwesomeIcon icon={config.icon} /> : undefined}
                label={payerName} 
                size="small" 
                sx={{ backgroundColor: config ? config.color : undefined }}
              />
            </Box>
          );
        }
      },
    ];

    // Add balance columns for each person
    const balanceColumns: GridColDef<ProcessedRow>[] = people.map(person => {
      const fieldName = `${person.replace(/\s+/g, '')}Balance`; // Remove spaces for field name
      const alreadyPaidFieldName = `${person.replace(/\s+/g, '')}AlreadyPaid`;
      
      return {
        field: fieldName,
        headerName: `${person}'s Balance`,
        type: 'number',
        width: 150,
        renderCell: (params) => {
          const isAlreadyPaid = params.row[alreadyPaidFieldName];
          const balance = Number(params.value);
          
          if (isAlreadyPaid) {
            // Show with strikethrough and gray color for already paid
            // Display the actual share amount but with strikethrough
            const shareAmount = params.row.share_each || 0;
            return (
              <Typography 
                sx={{
                  color: 'gray',
                  textDecoration: 'line-through',
                  fontWeight: 'bold'
                }}
              >
                -{shareAmount.toFixed(2)}
              </Typography>
            );
          } else {
            // Normal display
            return (
              <Typography 
                color={balance >= 0 ? 'green' : 'red'}
                fontWeight="bold"
              >
                {balance.toFixed(2)}
              </Typography>
            );
          }
        }
      };
    });

    return { 
      columns: [...baseColumns, ...balanceColumns], 
      rows: processedRows 
    };
  }, [enrichedItems, balances, loading]);

  if (loading) return <p>Loading items...</p>;
  if (error) return <p>Error loading items: {error}</p>;

  return (
    <Box sx={{ height: 800, width: '100%' }}>
      <DataGrid
        rows={rows}
        columns={columns}
        pageSizeOptions={[10, 25, 50, 100]}
        rowHeight={80}
        initialState={{
          pagination: { paginationModel: { pageSize: 100 } },
        }}
      />
    </Box>
  );
};

export default ItemsTable;

