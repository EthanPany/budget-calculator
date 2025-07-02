import { RawCsvRow, EnrichedItem, Balance } from '../types';
import { parseMoney, splitAndCleanNames } from '../utils/parsing';
import { v4 as uuidv4 } from 'uuid';

// Column headers from the CSV file. Case-insensitive matching.
const HEADERS = {
  ITEM: 'item',
  TOTAL_PAID: 'total paid',
  PERSON: 'person',
  PAY_BY: 'pay by',
  PAID_BY: 'paid by',
  ALREADY_PAID: 'already paid',
};

/**
 * Processes raw CSV data to calculate who owes what.
 * @param rawData - An array of objects from PapaParse.
 * @returns An object containing the list of all processed items and the final balances for each person.
 * @throws An error if the required columns are not found in the CSV.
 */
export const calculateBalances = (
  rawData: RawCsvRow[]
): { enrichedItems: EnrichedItem[]; balances: Balance[] } => {
  const balances: { [name: string]: number } = {};
  const enrichedItems: EnrichedItem[] = [];

  // Find the actual headers from the raw data, matching them case-insensitively
  const findHeader = (headerVariant: string) => {
    const rawHeaders = Object.keys(rawData[0] || {});
    const found = rawHeaders.find(h => h.toLowerCase().trim() === headerVariant);
    return found;
  };

  const itemHeader = findHeader(HEADERS.ITEM);
  const totalPaidHeader = findHeader(HEADERS.TOTAL_PAID);
  const personHeader = findHeader(HEADERS.PERSON);
  const payByHeader = findHeader(HEADERS.PAY_BY);

  if (!itemHeader || !totalPaidHeader || !personHeader || !payByHeader) {
    throw new Error(
      `CSV must contain the following columns: "${HEADERS.ITEM}", "${HEADERS.TOTAL_PAID}", "${HEADERS.PERSON}", and "${HEADERS.PAY_BY}".`
    );
  }

  // Optional headers
  const paidByHeader = findHeader(HEADERS.PAID_BY);
  const alreadyPaidHeader = findHeader(HEADERS.ALREADY_PAID);

  rawData.forEach(row => {
    const totalCost = parseMoney(row[totalPaidHeader]);
    if (totalCost === 0) {
      return; // Skip rows with no cost
    }

    const item = row[itemHeader] || 'Unnamed Item';
    const splitters = splitAndCleanNames(row[personHeader]);
    const payersPrimary = splitAndCleanNames(row[payByHeader]);
    const payersSecondary = paidByHeader ? splitAndCleanNames(row[paidByHeader]) : [];
    const allPayers = [...payersPrimary, ...payersSecondary];
    const alreadyPaid = alreadyPaidHeader ? splitAndCleanNames(row[alreadyPaidHeader]) : [];

    if (splitters.length === 0 || allPayers.length === 0) {
      console.warn(`Skipping row for "${item}" due to missing splitters or payers.`);
      return; // Can't process this row
    }

    // Initialize balances for any new person
    [...splitters, ...allPayers].forEach(name => {
      if (!(name in balances)) {
        balances[name] = 0;
      }
    });

    // Calculate share and credit/debit
    const sharePerPerson = totalCost / splitters.length;
    const creditPerPayer = totalCost / allPayers.length;

    // Debit splitters
    splitters.forEach(name => {
      if (!alreadyPaid.includes(name)) {
        balances[name] -= sharePerPerson;
      }
    });

    // Credit payers
    allPayers.forEach(name => {
      balances[name] += creditPerPayer;
    });

    enrichedItems.push({
      id: uuidv4(),
      item,
      totalCost,
      sharePerPerson,
      splitters: splitters.map(name => ({
        name,
        isPaid: alreadyPaid.includes(name),
      })),
      payers: allPayers,
    });
  });

  // Rounding fix to ensure total balance is zero
  const totalBalance = Object.values(balances).reduce((sum, b) => sum + b, 0);
  if (totalBalance !== 0 && Object.keys(balances).length > 0) {
    const firstPerson = Object.keys(balances).sort()[0];
    balances[firstPerson] -= totalBalance;
  }

  const finalBalances: Balance[] = Object.entries(balances)
    .map(([name, netBalance]) => ({
      name,
      netBalance: parseFloat(netBalance.toFixed(2)),
    }))
    .sort((a, b) => b.netBalance - a.netBalance);

  return { enrichedItems, balances: finalBalances };
}; 