import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { calculateBalances, RawItem } from './balanceCalculator';

const run = () => {
  const csvFilePath = path.join(__dirname, 'California 2052a19fea8981309ae8df393d4dda1c_all.csv');
  const fileContent = fs.readFileSync(csvFilePath, 'utf8');

  Papa.parse<RawItem>(fileContent, {
    header: true,
    complete: (results) => {
      // Filter out empty or invalid rows that PapaParse might create
      const validData = results.data.filter(row => row.Item && row['Total Paid'] && row['Person'] && row['Pay by']);
      const { enrichedItems, balances } = calculateBalances(validData);

      const enrichedCsv = Papa.unparse(enrichedItems);
      const balancesCsv = Papa.unparse(balances);

      fs.writeFileSync(path.join(__dirname, 'items_enriched.ts.csv'), enrichedCsv);
      fs.writeFileSync(path.join(__dirname, 'balances.ts.csv'), balancesCsv);

      console.log('TypeScript logic test files generated successfully.');
      console.log('You can now compare them with the Python-generated files.');
    },
    error: (error: Error) => {
      console.error('Error parsing CSV:', error);
    }
  });
};

run(); 