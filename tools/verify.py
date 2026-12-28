"""Offline verification of the published WuWa graphics snapshot and its reference."""
import csv
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "Android_config"
DATA = ROOT / "investigation" / "data"


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def occurrences(path):
    section = "Startup"
    for number, raw in enumerate(path.read_text(encoding="utf8").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith((";", "#")):
            continue
        if line.startswith("["):
            section = line
            continue
        for assignment in line.split() if path.suffix == ".txt" else [line]:
            key, sep, value = assignment.partition("=")
            if key.lower() == "cvars":
                key, sep, value = value.partition("=")
            require(sep or key.startswith("-"), f"Malformed assignment at {path.name} line {number}")
            yield (path.relative_to(ROOT).as_posix(), str(number), section, key, value if sep else "present")


def rows(name):
    with (DATA / name).open(encoding="utf8", newline="") as stream:
        return list(csv.DictReader(stream))


def main():
    files = sorted(p for p in CONFIG.rglob("*") if p.is_file())
    checks = (ROOT / "SHA256SUMS").read_text().splitlines()
    actual = [hashlib.sha256(p.read_bytes()).hexdigest() + "  " + p.relative_to(ROOT).as_posix()
              for p in files]
    require(len(files) == 6 and checks == actual, "Snapshot differs from the six published files")
    entries = [item for path in files for item in occurrences(path)]
    index = rows("parameters.csv")
    fields = ("file", "line", "section", "key", "value")
    indexed = [tuple(r[field] for field in fields) for r in index]
    require(sorted(entries) == sorted(indexed), "Location or value mismatch in the index")
    md = (ROOT / "cvar.md").read_text()
    descriptions = {}
    for line in md.split("## Texture field guide")[0].splitlines():
        if not line.startswith("| `") or line.count("|") != 6:
            continue
        key, _, _, level, text = (s.strip() for s in line.split("|")[1:-1])
        name = key.strip("`").lower()
        require(name not in descriptions and text, f"Duplicate or empty definition for {name}")
        descriptions[name] = (level, text)
    for row in index:
        key = row["key"].lower()
        require(descriptions.get(key) == (row["evidence"], row["explanation"]), f"Check {key}")
    require(set(descriptions) == {x[3].lower() for x in entries}, "Unmatched reference entry")
    require(len(entries) == 1006 and len(descriptions) == 870, "Unexpected snapshot size")
    for filename, key, size in [("pass1.csv", "Variable", 14), ("pass2.csv", "Name", 17)]:
        changes = rows(filename)
        require(len(changes) == size, f"Unexpected number of rows in {filename}")
        for row in changes:
            values = {v for path, _, _, k, v in entries
                      if path.endswith("/Engine.ini") and k.lower() == row[key].lower()}
            require(values == {row["Trial"]}, f"Trial value mismatch for {row[key]}")
    for page in ROOT.rglob("*.md"):
        for link in re.findall(r'\]\(([^)]+)\)', page.read_text(encoding="utf8")):
            target = link.split("#")[0]
            if target and not target.startswith("https://"):
                require((page.parent / target).exists(), f"Broken link in {page.name} to {target}")
    print(f"Verified {len(files)} files, {len(entries)} occurrences, {len(descriptions)} definitions and both passes.")


if __name__ == "__main__":
    main()
