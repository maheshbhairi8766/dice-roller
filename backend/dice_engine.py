import random
import re
from typing import List, Dict, Any

class DiceEngine:
    """Handles parsing and execution of dice notation strings."""

    @staticmethod
    def parse_notation(notation: str) -> Dict[str, Any]:
        """Parses a dice string like '3d6+2' into components."""
        # Regex to match: count (optional, default 1), sides, modifier (optional)
        pattern = r"^(?P<count>\d+)?d(?P<sides>\d+)(?P<modifier>[+-]\d+)?$"
        match = re.fullmatch(pattern, notation.replace(" ", "").lower())
        
        if not match:
            raise ValueError(f"Invalid dice notation: {notation}")
        
        count = int(match.group('count')) if match.group('count') else 1
        sides = int(match.group('sides'))
        modifier = int(match.group('modifier')) if match.group('modifier') else 0
        
        return {"count": count, "sides": sides, "modifier": modifier}

    @staticmethod
    def roll(notation: str) -> Dict[str, Any]:
        """Executes a dice roll based on the notation string."""
        try:
            params = DiceEngine.parse_notation(notation)
        except ValueError as e:
            return {"error": str(e), "notation": notation}

        count = params['count']
        sides = params['sides']
        modifier = params['modifier']

        # Limit count to prevent DoS
        if count > 100:
            return {"error": "Count too high (max 100)", "notation": notation}
        
        # Limit sides
        if sides > 1000:
             return {"error": "Sides too high (max 1000)", "notation": notation}

        rolls = [random.randint(1, sides) for _ in range(count)]
        total = sum(rolls) + modifier

        return {
            "notation": notation,
            "rolls": rolls,
            "modifier": modifier,
            "total": total,
            "details": f"{count}d{sides} ({' + '.join(map(str, rolls))}) {'+' if modifier >=0 else ''}{modifier} = {total}"
        }

if __name__ == "__main__":
    # Simple tests
    print(DiceEngine.roll("1d20"))
    print(DiceEngine.roll("3d6+3"))
    print(DiceEngine.roll("2d10-1"))
