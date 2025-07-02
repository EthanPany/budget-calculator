export interface RawItem {
  'Checkbox': string;
  'Item': string;
  'Total Paid': string;
  'Person': string;
  'Note': string;
  'Pay by': string;
  'Created time': string;
  'Already paid': string;
}

export interface EnrichedItem {
  item: string;
  total_cost: number;
  num_splitters: number;
  splitters: string;
  num_payers: number;
  payers: string;
  share_each: number;
}

export interface Balance {
  name: string;
  net_balance: number;
}

export const parseMoney = (moneyStr: string): number => {
  if (typeof moneyStr !== 'string') {
    return 0.0;
  }
  const valueStr = moneyStr.replace(/[^0-9.]/g, '');
  if (!valueStr) {
    return 0.0;
  }
  return parseFloat(valueStr);
};

export const splitPeople = (peopleStr: string): string[] => {
  if (typeof peopleStr !== 'string' || !peopleStr.trim()) {
    return [];
  }
  return peopleStr.split(',').map(name => name.trim()).filter(Boolean);
};

export const calculateBalances = (data: RawItem[]): { enrichedItems: EnrichedItem[], balances: Balance[] } => {
  const balancesMap = new Map<string, number>();
  const enrichedItems: EnrichedItem[] = [];

  for (const [index, row] of data.entries()) {
    const itemName = row['Item'];
    const cost = parseMoney(row['Total Paid']);

    if (cost === 0.0) {
      console.warn(`Row ${index + 2} ('${itemName}'): 'Total Paid' is empty or zero. Skipping.`);
      continue;
    }

    const splitters = splitPeople(row['Person']);
    if (splitters.length === 0) {
      console.warn(`Row ${index + 2} ('${itemName}'): 'Person' (splitters) is empty. Skipping.`);
      continue;
    }

    const allPayers = splitPeople(row['Pay by']);
    if (allPayers.length > 1) {
        console.warn(`Row ${index + 2} ('${itemName}'): Multiple people found in 'Pay by'. Only using the first: '${allPayers[0]}'.`);
    }

    const payers = allPayers.slice(0, 1);
    if (payers.length === 0) {
      console.warn(`Row ${index + 2} ('${itemName}'): 'Pay by' (payers) is empty. Skipping.`);
      continue;
    }

    // Debit each splitter
    const share = cost / splitters.length;
    for (const person of splitters) {
      balancesMap.set(person, (balancesMap.get(person) || 0) - share);
    }

    // Credit each payer
    const credit = cost / payers.length;
    for (const person of payers) {
      balancesMap.set(person, (balancesMap.get(person) || 0) + credit);
    }

    enrichedItems.push({
      item: itemName,
      total_cost: cost,
      num_splitters: splitters.length,
      splitters: splitters.join(','),
      num_payers: payers.length,
      payers: payers.join(','),
      share_each: share
    });
  }

  // Rounding fix
  let totalBalance = 0;
  for (const balance of balancesMap.values()) {
    totalBalance += balance;
  }

  if (totalBalance !== 0) {
    console.info(`Total balance is not zero (${totalBalance.toFixed(2)}). Applying rounding fix.`);
    if (balancesMap.size > 0) {
      const firstPerson = Array.from(balancesMap.keys()).sort()[0];
      balancesMap.set(firstPerson, (balancesMap.get(firstPerson) || 0) - totalBalance);
    }
  }
  
  // Final check for zero sum
  let finalSum = 0;
  for (const balance of balancesMap.values()) {
    finalSum += balance;
  }

  if (Math.abs(finalSum) > 1e-9) {
      console.error("Final balance does not sum to zero after rounding fix. Exiting.");
      // In a real app, you might throw an error here
  }

  const balances: Balance[] = Array.from(balancesMap.entries()).map(([name, net_balance]) => ({
    name,
    net_balance: parseFloat(net_balance.toFixed(2))
  }));

  return { enrichedItems, balances };
}; 