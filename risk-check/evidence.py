"""Compare JSON values and preserve evidence states."""


def strict_equal(a, b):
    # JSON numbers compare by numeric value; booleans are not numbers.
    if isinstance(a, bool) or isinstance(b, bool):
        return type(a) is type(b) and a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return a == b
    if type(a) is not type(b):
        return False
    if isinstance(a, dict):
        return a.keys() == b.keys() and all(strict_equal(a[k], b[k]) for k in a)
    if isinstance(a, list):
        return len(a) == len(b) and all(strict_equal(x, y) for x, y in zip(a, b))
    return a == b


def cell(row, key):
    """Represent absent, JSON null and unknown SQL NULL separately."""
    flag = row.get(key + "_present")
    if flag is False or key not in row:
        return {"state": "missing"}
    if key + "_present" in row and flag is None:
        return {"state": "unknown"}
    value = row[key]
    if value is None and flag is not True:
        return {"state": "unknown"}
    return {"state": "value", "value": value}
