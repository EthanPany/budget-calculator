import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import Papa from 'papaparse';
import { calculateBalances } from '../logic/balanceCalculator';
import type { RawItem, EnrichedItem, Balance } from '../types';

interface DataContextType {
  rawItems: RawItem[];
  enrichedItems: EnrichedItem[];
  balances: Balance[];
  loading: boolean;
  error: string | null;
  processCsv: (file: File) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [rawItems, setRawItems] = useState<RawItem[]>([]);
  const [enrichedItems, setEnrichedItems] = useState<EnrichedItem[]>([]);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const processCsv = (file: File) => {
    setLoading(true);
    setError(null);

    Papa.parse<RawItem>(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (result) => {
        const parsedRawItems = result.data;
        setRawItems(parsedRawItems);
        
        try {
          const { enrichedItems: calculatedItems, balances: calculatedBalances } = calculateBalances(parsedRawItems);
          setEnrichedItems(calculatedItems);
          setBalances(calculatedBalances);
        } catch (e) {
          if (e instanceof Error) {
            setError(`Error during calculation: ${e.message}`);
          } else {
            setError('An unknown error occurred during calculation.');
          }
        } finally {
          setLoading(false);
        }
      },
      error: (err: Error) => {
        setError(`Error parsing CSV: ${err.message}`);
        setLoading(false);
      },
    });
  };

  return (
    <DataContext.Provider value={{ rawItems, enrichedItems, balances, loading, error, processCsv }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}; 