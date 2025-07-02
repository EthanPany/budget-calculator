import logging
import re
from typing import List

def setup_logger():
    """Set up a basic logger."""
    logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
    return logging.getLogger(__name__)

logger = setup_logger()

def parse_money(money_str: str) -> float:
    """Parse a money string like '$1,241.69' into a float."""
    if not isinstance(money_str, str):
        return 0.0
    # Remove currency symbols and commas
    value_str = re.sub(r'[^\d.]', '', money_str)
    if not value_str:
        return 0.0
    return float(value_str)

def split_people(people_str: str) -> List[str]:
    """Split a comma-separated string of people into a list of names."""
    if not isinstance(people_str, str) or not people_str.strip():
        return []
    # Split by comma, strip whitespace, and remove empty strings
    return [name.strip() for name in people_str.split(',') if name.strip()] 