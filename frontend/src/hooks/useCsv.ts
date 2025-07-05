import { useState, useEffect } from 'react';
import Papa from 'papaparse';

export function useCsv<T>(fileName: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/${fileName}`);
        const text = await response.text();
        Papa.parse<T>(text, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (result) => {
            const cleanData = result.data.filter((row: any) => {
              if (!row) return false;
              if (fileName === 'balances.csv') {
                return row.name !== null && row.name !== '';
              }
              if (fileName === 'items_enriched.csv') {
                return row.item !== null && row.item !== '';
              }
              return true; // For any other file, don't filter based on these specific columns
            });
            setData(cleanData as T[]);
            setLoading(false);
          },
          error: (err: Error) => {
            setError(err);
            setLoading(false);
          },
        });
      } catch (err) {
        setError(err as Error);
        setLoading(false);
      }
    };

    fetchData();
  }, [fileName]);

  return { data, loading, error };
}

