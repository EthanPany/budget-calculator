import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { calculateBalances, RawItem } from '../frontend/src/logic/balanceCalculator.js';

const run = async () => {
  const csvFilePath = path.join(__dirname, '..', 'California 2052a19fea8981309ae8df393d4dda1c_all.csv');
  const fileContent = fs.readFileSync(csvFilePath, 'utf8');

  Papa.parse<RawItem>(fileContent, {
    header: true,
    complete: (results) => {
      const { enrichedItems, balances } = calculateBalances(results.data);

      const enrichedCsv = Papa.unparse(enrichedItems);
      const balancesCsv = Papa.unparse(balances);

      const enrichedOutputPath = path.join(__dirname, '..', 'items_enriched.ts.csv');
      const balancesOutputPath = path.join(__dirname, '..', 'balances.ts.csv');

      fs.writeFileSync(enrichedOutputPath, enrichedCsv);
      fs.writeFileSync(balancesOutputPath, balancesCsv);

      console.log('TypeScript logic test files generated:');
      console.log(`- ${enrichedOutputPath}`);
      console.log(`- ${balancesOutputPath}`);
    }
  });
};

run(); 