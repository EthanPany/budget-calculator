import argparse
import pandas as pd
from collections import defaultdict
import sys

from utils import parse_money, split_people, logger

def calculate_balances(input_file: str, items_out_file: str, balances_out_file: str, currency_symbol: str = '$'):
    """
    Reads an expense CSV, calculates balances, and writes output files.
    """
    try:
        df = pd.read_csv(input_file)
    except FileNotFoundError:
        logger.error(f"Input file not found: {input_file}")
        sys.exit(1)

    required_columns = ["Item", "Total Paid", "Person", "Pay by"]
    for col in required_columns:
        if col not in df.columns:
            logger.error(f"Missing required column in input CSV: {col}")
            sys.exit(1)
            
    balances = defaultdict(float)
    enriched_items = []

    # Assumption from README: 'Paid by' is for additional payers
    if "Paid by" not in df.columns:
        df["Paid by"] = ""
    df["Paid by"] = df["Paid by"].fillna("")

    if "Already paid" not in df.columns:
        df["Already paid"] = ""
    df["Already paid"] = df["Already paid"].fillna("")


    for index, row in df.iterrows():
        item_name = row["Item"]
        cost = parse_money(row["Total Paid"])

        if cost == 0.0:
            logger.warning(f"Row {index+2} ('{item_name}'): 'Total Paid' is empty or zero. Skipping.")
            continue

        splitters = split_people(row["Person"])
        if not splitters:
            logger.warning(f"Row {index+2} ('{item_name}'): 'Person' (splitters) is empty. Skipping.")
            continue
        
        all_payers = split_people(row["Pay by"])
        if len(all_payers) > 1:
            logger.warning(f"Row {index+2} ('{item_name}'): Multiple people found in 'Pay by'. Only using the first: '{all_payers[0]}'.")

        payers = all_payers[:1] # Take only the first person

        if not payers:
            logger.warning(f"Row {index+2} ('{item_name}'): 'Pay by' (payers) is empty. Skipping.")
            continue

        # Debit each splitter
        share = cost / len(splitters)
        for person in splitters:
            balances[person] -= share

        # Credit each payer
        credit = cost / len(payers)
        for person in payers:
            balances[person] += credit

        enriched_items.append({
            "item": item_name,
            "total_cost": cost,
            "num_splitters": len(splitters),
            "splitters": ",".join(splitters),
            "num_payers": len(payers),
            "payers": ",".join(payers),
            "share_each": share
        })

    # Rounding fix
    total_balance = sum(balances.values())
    if total_balance != 0:
        logger.info(f"Total balance is not zero ({total_balance:.2f}). Applying rounding fix.")
        if balances:
            # Add residual to the first person alphabetically
            first_person = sorted(balances.keys())[0]
            balances[first_person] -= total_balance


    # Final check
    if abs(sum(balances.values())) > 1e-9:
        logger.error("Final balance does not sum to zero after rounding fix. Exiting.")
        sys.exit(1)


    # Write enriched items CSV
    enriched_df = pd.DataFrame(enriched_items)
    enriched_df.to_csv(items_out_file, index=False)
    logger.info(f"Enriched items data written to {items_out_file}")

    # Write balances CSV
    balances_df = pd.DataFrame(list(balances.items()), columns=["name", "net_balance"])
    balances_df["net_balance"] = balances_df["net_balance"].round(2)
    balances_df.to_csv(balances_out_file, index=False)
    logger.info(f"Balances data written to {balances_out_file}")

    logger.info("Balance calculation complete.")


def main():
    parser = argparse.ArgumentParser(description="Calculate balances from a Notion expense CSV.")
    parser.add_argument("--input", required=True, help="Path to the input CSV file.")
    parser.add_argument("--items-out", required=True, help="Path for the enriched items output CSV.")
    parser.add_argument("--balances-out", required=True, help="Path for the balances output CSV.")
    parser.add_argument("--currency", default="$", help="Currency symbol to use (optional).")
    args = parser.parse_args()

    calculate_balances(args.input, args.items_out, args.balances_out, args.currency)

if __name__ == "__main__":
    main() 