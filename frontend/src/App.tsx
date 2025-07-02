import { useState, useMemo, useCallback } from 'react';
import Papa from 'papaparse';
import { useDropzone } from 'react-dropzone';
import { calculateBalances } from './hooks/useBalanceCalculator';
import { EnrichedItem, Balance, RawCsvRow } from './types';
import ItemsTable from './components/ItemsTable';
import BalancesTable from './components/BalancesTable';
import BalancesChart from './components/BalancesChart';
import {
  AppBar,
  Box,
  Container,
  CssBaseline,
  Fab,
  Grid,
  Paper,
  Toolbar,
  Typography,
  Alert,
  Fade,
  CircularProgress,
  useScrollTrigger,
  Zoom,
} from '@mui/material';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { ThemeProvider, createTheme } from '@mui/material/styles';

// A simple theme for the app. Dark mode can be toggled here later.
const theme = createTheme({
  palette: {
    mode: 'light', // 'light' or 'dark'
  },
});

const dropzoneStyles = {
  border: '2px dashed #cccccc',
  borderRadius: '4px',
  padding: '40px',
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'border .24s ease-in-out',
  height: '200px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#fafafa',
};

const dropzoneActiveStyles = {
  borderColor: 'green',
};

function ScrollToTop() {
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 100,
  });

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (
      (event.target as HTMLDivElement).ownerDocument || document
    ).querySelector('#back-to-top-anchor');

    if (anchor) {
      anchor.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <Zoom in={trigger}>
      <Box
        onClick={handleClick}
        role="presentation"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
      >
        <Fab color="primary" size="small" aria-label="scroll back to top">
          <KeyboardArrowUpIcon />
        </Fab>
      </Box>
    </Zoom>
  );
}

function App() {
  const [enrichedItems, setEnrichedItems] = useState<EnrichedItem[]>([]);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) {
      return;
    }
    setIsLoading(true);
    setError(null);

    Papa.parse<RawCsvRow>(acceptedFiles[0], {
      header: true,
      skipEmptyLines: true,
      complete: results => {
        try {
          const { enrichedItems: newItems, balances: newBalances } =
            calculateBalances(results.data);
          setEnrichedItems(newItems);
          setBalances(newBalances);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : 'An unknown error occurred during calculation.'
          );
        } finally {
          setIsLoading(false);
        }
      },
      error: err => {
        setError(err.message);
        setIsLoading(false);
      },
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
  });

  const hasData = enrichedItems.length > 0 && balances.length > 0;

  const memoizedDropzoneStyles = useMemo(
    () => ({
      ...dropzoneStyles,
      ...(isDragActive ? dropzoneActiveStyles : {}),
    }),
    [isDragActive]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" component="div">
            Trip Balance Calculator
          </Typography>
        </Toolbar>
      </AppBar>
      <div id="back-to-top-anchor" />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Grid container spacing={3}>
          {!hasData && (
            <Grid container xs={12}>
              <Paper sx={{ p: 2, width: '100%' }}>
                <Typography variant="h5" gutterBottom>
                  Upload Your Expense CSV
                </Typography>
                <div {...getRootProps({ style: memoizedDropzoneStyles })}>
                  <input {...getInputProps()} />
                  <CloudUploadIcon sx={{ fontSize: 48, mb: 2, color: 'primary.main' }} />
                  {isDragActive ? (
                    <Typography>Drop the file here ...</Typography>
                  ) : (
                    <Typography>Drag 'n' drop a CSV file here, or click to select file</Typography>
                  )}
                </div>
                {isLoading && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                    <CircularProgress />
                  </Box>
                )}
                {error && (
                  <Fade in={!!error}>
                    <Alert severity="error" sx={{ mt: 2 }}>
                      {error}
                    </Alert>
                  </Fade>
                )}
              </Paper>
            </Grid>
          )}

          {hasData && (
            <Fade in={hasData}>
              <Grid container spacing={3} sx={{p: 2}}>
                <Grid container xs={12}>
                  <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <BalancesChart data={balances} />
                  </Paper>
                </Grid>
                <Grid container xs={12} md={5}>
                  <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <BalancesTable data={balances} />
                  </Paper>
                </Grid>
                <Grid container xs={12} md={7}>
                  <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <ItemsTable data={enrichedItems} />
                  </Paper>
                </Grid>
              </Grid>
            </Fade>
          )}
        </Grid>
      </Container>
      <ScrollToTop />
    </ThemeProvider>
  );
}

export default App;
