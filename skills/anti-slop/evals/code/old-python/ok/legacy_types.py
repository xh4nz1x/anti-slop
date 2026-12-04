from typing import Dict, List, Optional


def index(rows: List[str]) -> Optional[Dict[str, int]]:
    return {row: i for i, row in enumerate(rows)} or None
