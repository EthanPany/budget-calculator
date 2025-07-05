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
  already_paid: string;
  [key: string]: any; // For dynamic person balance columns
}

const ItemsTable: React.FC = () => {
  const { enrichedItems, balances, loading, error } = useData();

  const { columns, rows } = useMemo(() => {
    if (loading || !enrichedItems.length) return { columns: [], rows: [] };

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
            // If they already paid, balance doesn't change (stays same as previous row)
          }
        });
      }
      
      // Credit the payer (but only for the amount they actually paid out of pocket)
      if (payer && runningBalances.hasOwnProperty(payer)) {
        // Calculate total amount already paid by others
        let totalAlreadyPaid = 0;
        if (splitters.length > 0) {
          const share = cost / splitters.length;
          alreadyPaidPeople.forEach(person => {
            if (splitters.includes(person)) {
              totalAlreadyPaid += share;
            }
          });
        }
        
        // The payer should only be credited for what they actually paid out of pocket
        const actualAmountPaid = cost - totalAlreadyPaid;
        runningBalances[payer] += actualAmountPaid;
      }
      
      // Create a row with current running balances
      const row: ProcessedRow = {
        id: index,
        item: item.item,
        total_cost: item.total_cost,
        splitters: item.splitters,
        payers: item.payers,
        share_each: item.share_each,
        already_paid: item.already_paid,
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

    // Calculate delta amounts for gradient coloring
    const allDeltas: number[] = [];
    processedRows.forEach((row, index) => {
      people.forEach(person => {
        const fieldName = `${person.replace(/\s+/g, '')}Balance`;
        const currentBalance = Number(row[fieldName]);
        const previousBalance = index > 0 ? Number(processedRows[index - 1][fieldName]) : 0;
        const delta = Math.abs(currentBalance - previousBalance);
        if (delta > 0) allDeltas.push(delta);
      });
    });
    
    const maxDelta = Math.max(...allDeltas, 1);
    const minDelta = Math.min(...allDeltas, 0);

    // Define base columns
    const baseColumns: GridColDef<ProcessedRow>[] = [
      { 
        field: 'rowNumber', 
        headerName: '#', 
        width: 60,
        pinned: 'left', // Also freeze the row number column
        sortable: false,
        renderCell: (params) => (
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            fontWeight: 'bold',
            color: 'text.secondary'
          }}>
            {params.row.id + 1}
          </Box>
        ),
      },
      { 
        field: 'item', 
        headerName: 'Item', 
        width: 200,
        pinned: 'left', // Freeze the first column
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
          const alreadyPaidPeople = (params.row.already_paid || '').split(',').filter(Boolean);
          
          return (
            <Box>
              <Typography variant="body2">{splitters.length} People</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {splitters.map((name: string) => {
                  const trimmedName = name.trim();
                  const config = personConfig[normalizeName(trimmedName)];
                  const hasAlreadyPaid = alreadyPaidPeople.includes(trimmedName);
                  
                  return (
                    <Chip 
                      key={trimmedName}
                      icon={config ? <FontAwesomeIcon icon={config.icon} /> : undefined}
                      label={trimmedName}
                      size="small" 
                      sx={{ 
                        backgroundColor: config ? config.color : undefined,
                        textDecoration: hasAlreadyPaid ? 'line-through' : 'none',
                        '& .MuiChip-label': {
                          textDecoration: hasAlreadyPaid ? 'line-through' : 'none',
                          color: hasAlreadyPaid ? 'gray' : 'inherit'
                        }
                      }}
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
          
          // Calculate the delta for this specific row
          const currentRowIndex = params.row.id;
          const previousBalance = currentRowIndex > 0 ? 
            Number(processedRows[currentRowIndex - 1][fieldName]) : 0;
          const delta = balance - previousBalance;
          const deltaAbs = Math.abs(delta);
          
          // Calculate gradient intensity based on amount (0-1 scale)
          const intensity = deltaAbs > 0 ? Math.min(deltaAbs / (maxDelta * 0.7), 1) : 0;
          
          // Determine delta display and colors
          let deltaDisplay: string;
          let deltaColor: string;
          
          if (isAlreadyPaid && delta === 0) {
            // Show the amount they would have paid (their share) with strikethrough
            const splitters = (params.row.splitters || '').toString().split(',').map(s => s.trim()).filter(Boolean);
            const cost = Number(params.row.total_cost);
            const share = splitters.length > 0 ? cost / splitters.length : 0;
            deltaDisplay = `-${share.toFixed(2)}`;
            deltaColor = '#999'; // Gray for already paid
          } else {
            // Normal delta display with gradient coloring
            deltaDisplay = delta === 0 ? '0' : (delta > 0 ? `+${delta.toFixed(2)}` : delta.toFixed(2));
            
            if (delta === 0) {
              deltaColor = '#666';
            } else if (delta > 0) {
              // Green gradient - light for small amounts, dark/vibrant for large amounts
              const lightness = Math.round(220 - (120 * intensity)); // 220 (very light green) to 100 (dark green)
              deltaColor = `rgb(${Math.max(0, lightness - 100)}, ${Math.min(255, 150 + (105 * intensity))}, ${Math.max(0, lightness - 100)})`;
            } else {
              // Red gradient - light for small amounts, dark/vibrant for large amounts
              const lightness = Math.round(220 - (120 * intensity)); // 220 (very light red) to 100 (dark red)
              deltaColor = `rgb(${Math.min(255, 150 + (105 * intensity))}, ${Math.max(0, lightness - 100)}, ${Math.max(0, lightness - 100)})`;
            }
          }
          
          // Always show the actual running balance without strikethrough
          return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
              <Typography 
                sx={{
                  color: balance >= 0 ? 'green' : 'red',
                  fontWeight: 'bold',
                  fontSize: '0.9rem'
                }}
              >
                {balance.toFixed(2)}
              </Typography>
              <Chip
                label={deltaDisplay}
                size="small"
                sx={{
                  backgroundColor: deltaColor,
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '0.7rem',
                  height: '20px',
                  textDecoration: isAlreadyPaid && delta === 0 ? 'line-through' : 'none',
                  '& .MuiChip-label': {
                    px: 1,
                    fontSize: '0.7rem',
                    textDecoration: isAlreadyPaid && delta === 0 ? 'line-through' : 'none'
                  }
                }}
              />
            </Box>
          );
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
    <Box sx={{ 
      height: '100%', 
      width: '100%', 
      // minWidth: '1400px', // Ensure minimum width to show all columns
      overflow: 'auto' // Allow scrolling if needed
    }}>
      <DataGrid
        rows={rows}
        columns={columns}
        pageSizeOptions={[10, 25, 50, 100]}
        rowHeight={80}
        initialState={{
          pagination: { paginationModel: { pageSize: 100 } },
        }}
        sx={{
          '& .MuiDataGrid-root': {
            minWidth: '1400px' // Ensure DataGrid itself has minimum width
          }
        }}
      />
    </Box>
  );
};

export default ItemsTable;

