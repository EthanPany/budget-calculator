import React, { useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { Box, Typography, Chip, useTheme, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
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

const personConfig: { [key: string]: { icon: any; color: string; darkColor: string } } = {
  'ethan pan': { icon: faUser, color: '#FFDDC1', darkColor: '#8B4513' },
  'zac liu': { icon: faUserAstronaut, color: '#D4F1F4', darkColor: '#2F4F4F' },
  'jack zhang': { icon: faUserSecret, color: '#F0E68C', darkColor: '#8B8000' },
  'carl he': { icon: faUserNinja, color: '#C1FFC1', darkColor: '#006400' },
  'betty he': { icon: faUserTie, color: '#E6E6FA', darkColor: '#663399' },
};

const normalizeName = (name: string) => name.trim().toLowerCase();

// Pre-computed color palettes for better performance
const DARK_COLORS = {
  positive: { base: '#4caf50', gradient: { start: [40, 120, 40], end: [0, 255, 0] } },
  negative: { base: '#f44336', gradient: { start: [120, 40, 40], end: [255, 0, 0] } },
  neutral: '#555555',
  gray: '#666666',
  cost: { start: '#2a2a2a', end: '#ff6b6b' }
};

const LIGHT_COLORS = {
  positive: { base: 'green', gradient: { start: [200, 255, 200], end: [0, 150, 0] } },
  negative: { base: 'red', gradient: { start: [255, 200, 200], end: [150, 0, 0] } },
  neutral: '#8bcef7',
  gray: '#999999',
  cost: { start: '#ffffcc', end: '#ff4444' }
};

// Optimized color calculation with caching
const colorCache = new Map<string, string>();

const getGradientColor = (value: number, maxValue: number, isDark: boolean, isPositive: boolean): string => {
  const cacheKey = `${value}-${maxValue}-${isDark}-${isPositive}`;
  if (colorCache.has(cacheKey)) {
    return colorCache.get(cacheKey)!;
  }

  // Cap the value at maxValue for better color distribution
  const cappedValue = Math.min(Math.abs(value), maxValue);
  const intensity = cappedValue / maxValue;
  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;
  const gradient = isPositive ? colors.positive.gradient : colors.negative.gradient;
  
  const r = Math.round(gradient.start[0] + (gradient.end[0] - gradient.start[0]) * intensity);
  const g = Math.round(gradient.start[1] + (gradient.end[1] - gradient.start[1]) * intensity);
  const b = Math.round(gradient.start[2] + (gradient.end[2] - gradient.start[2]) * intensity);
  
  const color = `rgb(${Math.max(0, Math.min(255, r))}, ${Math.max(0, Math.min(255, g))}, ${Math.max(0, Math.min(255, b))})`;
  colorCache.set(cacheKey, color);
  return color;
};

// Memoized components for better performance
const CategoryIcon = React.memo(({ item }: { item: string }) => (
  <FontAwesomeIcon icon={categoryIcons[categorize(item)] || faQuestionCircle} style={{ marginRight: '8px' }} />
));
CategoryIcon.displayName = 'CategoryIcon';

const PersonChip = React.memo(({ 
  name, 
  hasStrikethrough, 
  isDark 
}: { 
  name: string; 
  hasStrikethrough?: boolean; 
  isDark: boolean; 
}) => {
  const trimmedName = name.trim();
  const config = personConfig[normalizeName(trimmedName)];
  
  return (
    <Chip 
      icon={config ? <FontAwesomeIcon icon={config.icon} /> : undefined}
      label={trimmedName}
      size="small" 
      sx={{ 
        backgroundColor: config ? 
          (isDark ? config.darkColor : config.color) : 
          (isDark ? '#555555' : '#e0e0e0'),
        color: isDark ? '#ffffff' : '#000000',
        textDecoration: hasStrikethrough ? 'line-through' : 'none',
        '& .MuiChip-label': {
          textDecoration: hasStrikethrough ? 'line-through' : 'none',
          color: hasStrikethrough ? 
            (isDark ? '#888888' : 'gray') : 
            (isDark ? '#ffffff' : 'inherit')
        }
      }}
    />
  );
});
PersonChip.displayName = 'PersonChip';

const CostCell = React.memo(({ 
  value, 
  backgroundColor, 
  isDark 
}: { 
  value: number; 
  backgroundColor: string; 
  isDark: boolean; 
}) => (
  <Box sx={{
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor,
    fontWeight: 'bold',
    color: isDark ? '#ffffff' : '#000000',
  }}>
    {value.toFixed(2)}
  </Box>
));
CostCell.displayName = 'CostCell';

const BalanceCell = React.memo(({ 
  balance, 
  delta, 
  deltaDisplay, 
  deltaColor, 
  isAlreadyPaid, 
  isDark 
}: { 
  balance: number; 
  delta: number; 
  deltaDisplay: string; 
  deltaColor: string; 
  isAlreadyPaid: boolean; 
  isDark: boolean; 
}) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
    <Typography 
      sx={{
        color: balance >= 0 ? 
          (isDark ? '#4caf50' : 'green') : 
          (isDark ? '#f44336' : 'red'),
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
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: '0.7rem',
        height: '20px',
        textDecoration: isAlreadyPaid && delta === 0 ? 'line-through' : 'none',
        '& .MuiChip-label': {
          px: 1,
          fontSize: '0.7rem',
          color: '#ffffff',
          textDecoration: isAlreadyPaid && delta === 0 ? 'line-through' : 'none'
        }
      }}
    />
  </Box>
));
BalanceCell.displayName = 'BalanceCell';

interface ProcessedRow {
  id: number;
  rowNumber: number;
  item: string;
  total_cost: number;
  splitters: string;
  payers: string;
  already_paid?: string;
  note?: string;
  [key: string]: any;
}

const ItemsTable: React.FC = React.memo(() => {
  const { enrichedItems, balances, loading } = useData();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // State for notes dialog
  const [notesDialog, setNotesDialog] = React.useState<{
    open: boolean;
    item: string;
    notes: string;
  }>({
    open: false,
    item: '',
    notes: ''
  });

  // Handle double-click on item title
  const handleItemDoubleClick = (item: any) => {
    const notes = item.note || 'No notes available for this item.';
    setNotesDialog({
      open: true,
      item: item.item || 'Unknown Item',
      notes: notes
    });
  };

  // Close notes dialog
  const handleCloseNotesDialog = () => {
    setNotesDialog({
      open: false,
      item: '',
      notes: ''
    });
  };

  // Memoize color scale calculation
  const colorScale = useMemo(() => {
    if (!enrichedItems.length) return null;
    const costs = enrichedItems.map(i => i.total_cost);
    return scaleLinear<string>()
      .domain([Math.min(...costs), Math.max(...costs)])
      .range(isDark ? [DARK_COLORS.cost.start, DARK_COLORS.cost.end] : [LIGHT_COLORS.cost.start, LIGHT_COLORS.cost.end]);
  }, [enrichedItems, isDark]);

  // Memoize processed data
  const processedData = useMemo(() => {
    if (loading || !enrichedItems.length) return { processedRows: [], maxDelta: 0 };

    const people = balances.map(b => b.name);
    
    // Calculate max delta for color scaling, capped at 600 for better color distribution
    const allDeltas = enrichedItems.flatMap(item => {
      const cost = Number(item.total_cost);
      const splitters = (item.splitters || '').toString().split(',').map(s => s.trim()).filter(Boolean);
      const sharePerPerson = splitters.length > 0 ? cost / splitters.length : 0;
      return [sharePerPerson, cost]; // Include both individual shares and total costs
    });
    
    const maxDelta = Math.min(Math.max(...allDeltas), 600); // Cap at 600 for better color visibility

    const runningBalances: { [key: string]: number } = {};
    people.forEach(person => {
      runningBalances[normalizeName(person)] = 0;
    });

    const processedRows: ProcessedRow[] = enrichedItems.map((item, index) => {
      const splitters = (item.splitters || '').split(',').map(s => s.trim()).filter(Boolean);
      const payers = (item.payers || '').split(',').map(s => s.trim()).filter(Boolean);
      const alreadyPaidPeople = (item.already_paid || '').split(',').map(s => s.trim()).filter(Boolean);
      const cost = Number(item.total_cost);
      const sharePerPerson = splitters.length > 0 ? cost / splitters.length : 0;

      // Update running balances and track max delta
      splitters.forEach(splitter => {
        const normalizedSplitter = normalizeName(splitter);
        if (!alreadyPaidPeople.includes(splitter)) {
          runningBalances[normalizedSplitter] -= sharePerPerson;
        }
      });

      // Credit the payer, but only for the amount they actually paid out of pocket
      if (payers.length > 0) {
        const payer = payers[0];
        const normalizedPayer = normalizeName(payer);
        
        // Calculate total amount already paid by others
        let totalAlreadyPaid = 0;
        alreadyPaidPeople.forEach(person => {
          if (splitters.includes(person)) {
            totalAlreadyPaid += sharePerPerson;
          }
        });
        
        // The payer should only be credited for what they actually paid out of pocket
        const actualAmountPaid = cost - totalAlreadyPaid;
        runningBalances[normalizedPayer] += actualAmountPaid;
      }

      return {
        id: index,
        rowNumber: index + 1,
        item: item.item,
        total_cost: cost,
        splitters: item.splitters || '',
        payers: item.payers || '',
        already_paid: item.already_paid || '',
        note: item.note || '',
        ...people.reduce((acc, person) => {
          acc[`${normalizeName(person)}_balance`] = runningBalances[normalizeName(person)];
          return acc;
        }, {} as { [key: string]: number })
      };
    });

    return { processedRows, maxDelta };
  }, [enrichedItems, balances, loading]);

  // Memoize column definitions
  const columns = useMemo(() => {
    if (!processedData.processedRows.length) return [];

    const people = balances.map(b => b.name);
    
    const baseColumns: GridColDef<ProcessedRow>[] = [
      { 
        field: 'rowNumber', 
        headerName: '#', 
        width: 50,
        // pinned: 'left', // Remove pinned as it's not supported in this version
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
        // pinned: 'left', // Remove pinned as it's not supported in this version
      renderCell: (params) => (
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center',
              cursor: 'pointer',
              py: 0.5,
              px: 0.5,
              borderRadius: 1,
              userSelect: 'none',
              '&:hover': {
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
              }
            }}
            onDoubleClick={() => handleItemDoubleClick(params.row)}
            title="Double-click to view notes"
          >
            <CategoryIcon item={params.value} />
          {params.value}
        </Box>
      ),
    },
    { 
      field: 'total_cost', 
      headerName: 'Cost', 
      type: 'number', 
        width: 120,
        headerAlign: 'left',
        renderCell: (params) => (
          <CostCell 
            value={Number(params.value)}
            backgroundColor={colorScale ? colorScale(Number(params.value)) : 'transparent'}
            isDark={isDark}
          />
        )
    },
    { 
      field: 'splitters', 
      headerName: 'Split By', 
      width: 300,
      renderCell: (params) => {
        const splitters = (params.value as string || '').split(',').filter(Boolean);
          const alreadyPaidPeople = (params.row.already_paid || '').split(',').filter(Boolean);
          
          // Sort splitters alphabetically for consistent positioning
          const sortedSplitters = [...splitters].sort((a, b) => a.trim().toLowerCase().localeCompare(b.trim().toLowerCase()));
          
        return (
            <Box sx={{ py: 1 }}>
            <Typography variant="body2">{splitters.length} People</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                {sortedSplitters.map((name: string) => {
                  const hasAlreadyPaid = alreadyPaidPeople.includes(name.trim());
                return (
                    <PersonChip 
                      key={name.trim()}
                      name={name}
                      hasStrikethrough={hasAlreadyPaid}
                      isDark={isDark}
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
          
        return (
            <Box sx={{ py: 1 }}>
            <Typography variant="body2">1 Person</Typography>
              <Box sx={{ mt: 0.5 }}>
                <PersonChip name={payerName} isDark={isDark} />
              </Box>
          </Box>
        );
      }
    },
    ];

    const balanceColumns: GridColDef<ProcessedRow>[] = people.map(person => {
      const normalizedPerson = normalizeName(person);
      return {
        field: `${normalizedPerson}_balance`,
        headerName: `${person}'s Balance`,
        width: 150,
      type: 'number',
        renderCell: (params) => {
          const balance = Number(params.value) || 0;
          const currentRowIndex = params.row.id;
          const prevBalance = currentRowIndex === 0 ? 0 : 
            Number(processedData.processedRows[currentRowIndex - 1][`${normalizedPerson}_balance`]) || 0;
          const delta = balance - prevBalance;
          
          const alreadyPaidPeople = (params.row.already_paid || '').split(',').map((s: string) => s.trim()).filter(Boolean);
          const isAlreadyPaid = alreadyPaidPeople.some((name: string) => normalizeName(name) === normalizedPerson);
          
          let deltaDisplay: string;
          let deltaColor: string;
          
          if (isAlreadyPaid && delta === 0) {
            const splitters = (params.row.splitters || '').toString().split(',').map(s => s.trim()).filter(Boolean);
            const cost = Number(params.row.total_cost);
            const share = splitters.length > 0 ? cost / splitters.length : 0;
            deltaDisplay = `-${share.toFixed(2)}`;
            deltaColor = isDark ? DARK_COLORS.gray : LIGHT_COLORS.gray;
          } else {
            deltaDisplay = delta === 0 ? '0' : (delta > 0 ? `+${delta.toFixed(2)}` : delta.toFixed(2));
            
            if (delta === 0) {
              deltaColor = isDark ? DARK_COLORS.neutral : LIGHT_COLORS.neutral;
            } else {
              deltaColor = getGradientColor(delta, processedData.maxDelta, isDark, delta > 0);
            }
          }
          
          return (
            <BalanceCell 
              balance={balance}
              delta={delta}
              deltaDisplay={deltaDisplay}
              deltaColor={deltaColor}
              isAlreadyPaid={isAlreadyPaid}
              isDark={isDark}
            />
          );
        }
      };
    });

    return [...baseColumns, ...balanceColumns];
  }, [balances, processedData, colorScale, isDark]);

  if (loading) return <p>Loading items...</p>;

  return (
    <Box sx={{ height: '100%', width: '100%', minWidth: '1400px' }}>
      <DataGrid
        rows={processedData.processedRows}
        columns={columns}
        pageSizeOptions={[25, 50, 100]}
        initialState={{
          pagination: { paginationModel: { pageSize: 100 } },
        }}
        disableRowSelectionOnClick
        rowHeight={100}
        sx={{
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: 'background.paper',
          },
          '& .MuiDataGrid-cell': {
            borderColor: 'divider',
          },
        }}
      />
      <Dialog
        open={notesDialog.open}
        onClose={handleCloseNotesDialog}
        aria-labelledby="notes-dialog-title"
        aria-describedby="notes-dialog-description"
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle id="notes-dialog-title">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FontAwesomeIcon icon={faQuestionCircle} />
            <Typography variant="h6" component="span">
              Notes for "{notesDialog.item}"
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography 
            id="notes-dialog-description"
            variant="body1"
            sx={{ 
              mt: 1,
              whiteSpace: 'pre-wrap',
              color: 'text.primary'
            }}
          >
            {notesDialog.notes}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseNotesDialog} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
});
ItemsTable.displayName = 'ItemsTable';

export default ItemsTable;

