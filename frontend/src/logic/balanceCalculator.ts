import type { RawItem, EnrichedItem, Balance } from '../types';

export const parseMoney = (moneyStr: string): number => {
  if (typeof moneyStr !== 'string') {
    return 0.0;
  }
  const valueStr = moneyStr.replace(/[^\d.]/g, '');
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

    // Parse already paid people
    const alreadyPaidPeople = splitPeople(row['Already paid'] || '');
    
    // Calculate share per person
    const share = cost / splitters.length;
    
    // Debit each splitter (but not those who already paid)
    for (const person of splitters) {
      if (!alreadyPaidPeople.includes(person)) {
        // Person still owes their share
        balancesMap.set(person, (balancesMap.get(person) || 0) - share);
      }
      // If person already paid, their balance change is 0 (no debit)
    }

    // Credit each payer (they paid the full amount)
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
      share_each: share,
      already_paid: alreadyPaidPeople.join(',') // Add this field to track who already paid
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

  const balances: Balance[] = Array.from(balancesMap.entries()).map(([name, net_balance]) => ({
    name,
    net_balance: parseFloat(net_balance.toFixed(2))
  }));

  return { enrichedItems, balances };
}; 