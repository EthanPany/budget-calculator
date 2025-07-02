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
            setData(result.data);
            setLoading(false);
          },
          error: (err) => {
            setError(err);
            setLoading(false);
          },
        });
      } catch (e) {
        setError(e as Error);
        setLoading(false);
      }
    };

    fetchData();
  }, [fileName]);

  return { data, loading, error };
}

