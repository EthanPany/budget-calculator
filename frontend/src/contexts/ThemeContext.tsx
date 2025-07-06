import React, { createContext, useState, useMemo, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useMediaQuery } from '@mui/material';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const ThemeContext = createContext<ThemeContextType>({
  mode: 'system',
  setMode: () => {},
});

interface ThemeProviderProps {
  children: ReactNode;
}

// Pre-defined theme configurations for better performance
const createDarkTheme = () => createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0a0a0a',
      paper: '#1a1a1a',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b0b0b0',
    },
    primary: {
      main: '#90caf9',
      light: '#bbdefb',
      dark: '#42a5f5',
    },
    secondary: {
      main: '#f48fb1',
      light: '#f8bbd9',
      dark: '#f06292',
    },
    error: {
      main: '#f44336',
      light: '#ff7961',
      dark: '#ba000d',
    },
    warning: {
      main: '#ff9800',
      light: '#ffb74d',
      dark: '#f57c00',
    },
    info: {
      main: '#2196f3',
      light: '#64b5f6',
      dark: '#1976d2',
    },
    success: {
      main: '#4caf50',
      light: '#81c784',
      dark: '#388e3c',
    },
    divider: '#333333',
  },
  transitions: {
    duration: {
      shortest: 150,
      shorter: 200,
      short: 250,
      standard: 300,
      complex: 375,
      enteringScreen: 225,
      leavingScreen: 195,
    },
    easing: {
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          // Remove transition animations
        },
        body: {
          // Remove transition animations
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          backgroundColor: '#1a1a1a',
          // Remove transition animations
          '& .MuiDataGrid-cell': {
            borderColor: '#333333',
            // Remove transition animations
          },
          '& .MuiDataGrid-columnHeader': {
            backgroundColor: '#2a2a2a',
            color: '#ffffff',
            borderColor: '#333333',
            // Remove transition animations
          },
          '& .MuiDataGrid-row:hover': {
            backgroundColor: '#252525',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#1a1a1a',
          color: '#ffffff',
          // Remove transition animations
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          // Remove transition animations
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          color: '#ffffff',
          // Remove transition animations
        },
      },
    },
  },
});

const createLightTheme = () => createTheme({
  palette: {
    mode: 'light',
  },
  transitions: {
    duration: {
      shortest: 150,
      shorter: 200,
      short: 250,
      standard: 300,
      complex: 375,
      enteringScreen: 225,
      leavingScreen: 195,
    },
    easing: {
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          // Remove transition animations
        },
        body: {
          // Remove transition animations
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          // Remove transition animations
          '& .MuiDataGrid-cell': {
            borderColor: '#e0e0e0',
            // Remove transition animations
          },
          '& .MuiDataGrid-columnHeader': {
            backgroundColor: '#f5f5f5',
            borderColor: '#e0e0e0',
            // Remove transition animations
          },
          '& .MuiDataGrid-row:hover': {
            backgroundColor: '#f9f9f9',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          // Remove transition animations
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          // Remove transition animations
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          // Remove transition animations
        },
      },
    },
  },
});

// Cache themes to avoid recreation
const darkTheme = createDarkTheme();
const lightTheme = createLightTheme();

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('system');
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');

  useEffect(() => {
    const savedMode = localStorage.getItem('themeMode') as ThemeMode | null;
    if (savedMode) {
      setMode(savedMode);
    }
  }, []);

  // Memoize the actual theme to prevent recreation
  const theme = useMemo(() => {
    const finalMode = mode === 'system' ? (prefersDarkMode ? 'dark' : 'light') : mode;
    return finalMode === 'dark' ? darkTheme : lightTheme;
  }, [mode, prefersDarkMode]);

  // Memoize the setMode function to prevent context re-renders
  const handleSetMode = useCallback((newMode: ThemeMode) => {
    localStorage.setItem('themeMode', newMode);
    setMode(newMode);
  }, []);

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    mode,
    setMode: handleSetMode,
  }), [mode, handleSetMode]);

  return (
    <ThemeContext.Provider value={contextValue}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}; 