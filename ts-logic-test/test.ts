import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Papa from 'papaparse';
import { calculateBalances, RawItem } from './balanceCalculator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const run = () => {
  const csvFilePath = path.resolve(__dirname, '..', 'California 2052a19fea8981309ae8df393d4dda1c_all.csv');
  const fileContent = fs.readFileSync(csvFilePath, 'utf8');

  Papa.parse<RawItem>(fileContent, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      // Filter out any potential empty rows parsed
      const validData = results.data.filter(row => row.Item && row['Total Paid']);
      const { enrichedItems, balances } = calculateBalances(validData);

      const enrichedCsv = Papa.unparse(enrichedItems);
      const balancesCsv = Papa.unparse(balances);

      const enrichedOutputPath = path.resolve(__dirname, '..', 'items_enriched.ts.csv');
      const balancesOutputPath = path.resolve(__dirname, '..', 'balances.ts.csv');

      fs.writeFileSync(enrichedOutputPath, enrichedCsv);
      console.log(`✅ Enriched items data written to ${enrichedOutputPath}`);

      fs.writeFileSync(balancesOutputPath, balancesCsv);
      console.log(`✅ Balances data written to ${balancesOutputPath}`);
    }
  });
};

run(); 