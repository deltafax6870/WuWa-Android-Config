"""Apply the accompanying numeric renderer patch to WuWa Global through ADB."""
import argparse
import hashlib
import os
from pathlib import Path
import re
import secrets
import subprocess
import sys

PACKAGE = "com.kurogame.wutheringwaves.global"
FOLDER = f"/sdcard/Android/data/{PACKAGE}/files/UE4Game/Client/Client/Saved/Config/Android"
ROOT = Path(__file__).resolve().parent
PATCH = ROOT / "UE4Game/Client/Client/Saved/Config/Android/Engine.ini"
START = "; WuWa generator begin"
END = "; WuWa generator end"
PAUSED = "; WuWa generator original | "
LIMIT = 2 * 1024 * 1024
ALLOWED = None  # Set to the reviewed key list when packaging.


def check(ok, msg):
    if not ok:
        raise ValueError(msg)


def text_bytes(data):
    check(len(data) <= LIMIT and b"\0" not in data, "Expected a small UTF-8 Engine.ini")
    return data.decode("utf-8-sig")


def parse_patch(data):
    text = text_bytes(data)
    lines = text.strip().splitlines()
    check(lines and lines[0] == "[ConsoleVariables]", "Missing generator section")
    rules = {}
    for line in lines[1:]:
        m = re.fullmatch(r"((?:r|fx|grass|foliage|Niagara|wp)\.[A-Za-z0-9_.]+)=(-?\d+(?:\.\d+)?)", line)
        check(m and m[1].lower() not in rules, "Invalid or duplicate renderer assignment")
        check(ALLOWED is None or m[1].lower() in ALLOWED, "Unknown renderer assignment")
        rules[m[1].lower()] = line
    check(0 < len(rules) <= 128, "Unexpected patch size")
    return rules


def merge(original, patch):
    rules = parse_patch(patch)
    text = text_bytes(original)
    newline = "\r\n" if "\r\n" in text else "\n"
    lines = text.replace("\r\n", "\n").split("\n")
    check(not text or any(re.fullmatch(r"\[[^\]]+\]", x.strip()) for x in lines),
          "Expected an INI containing section headers")
    # Restore previously superseded values before installing the new selection.
    clean = []
    inside = False
    blocks = 0
    for line in lines:
        if line == START:
            check(not inside and blocks == 0, "Unexpected number of managed blocks")
            blocks += 1
            inside = True
        elif line == END:
            check(inside, "Broken managed block")
            inside = False
        elif not inside:
            clean.append(line.removeprefix(PAUSED))
    check(not inside, "Unclosed managed block")
    output = []
    found = False
    for line in clean:
        if line.strip().lower() == "[consolevariables]":
            check(not found, "Multiple ConsoleVariables sections. Merge manually.")
            found = True
            output.extend([line, START, *rules.values(), END])
        else:
            name = line.partition("=")[0].strip().lower()
            output.append(PAUSED + line if "=" in line and name in rules else line)
    if not found:
        if output == [""]:
            output.clear()
        if output and output[-1]:
            output.append("")
        output.extend(["[ConsoleVariables]", START, *rules.values(), END, ""])
    bom = b"\xef\xbb\xbf" if original.startswith(b"\xef\xbb\xbf") else b""
    return bom + newline.join(output).encode("utf-8")


def adb(*args):
    return subprocess.check_output(["adb", *args], timeout=25)


def shell(cmd):
    return adb("shell", cmd).decode().strip()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def idle():
    state = shell(f'cmd activity get-uid-state $(cmd package list packages -U {PACKAGE} | cut -d: -f3)')
    check(state in ("20 (NONEXISTENT)", "19 (CACHED_EMPTY)"),
          "Exit WuWa and wait for background activity to end, then retry.")


def read_live():
    check(shell(f'test -d {FOLDER} && test -w {FOLDER} && echo ready') == "ready",
          "Launch the global client once, close it and check USB permissions.")
    status = shell(f'cd {FOLDER} && if test -L Engine.ini; then echo link; '
                   'elif test -e Engine.ini; then stat -c %s Engine.ini; else echo missing; fi')
    if status == "missing":
        return None
    check(status.isdigit() and int(status) <= LIMIT, "Unexpected target file type or size")
    value = adb("exec-out", "cat", FOLDER + "/Engine.ini")
    check(len(value) == int(status) and digest(value) == shell(f'sha256sum {FOLDER}/Engine.ini').split()[0],
          "Readback mismatch. No changes made.")
    return value


def write_live(old, new):
    # No local INI contents or user-supplied file names become shell commands.
    idle()
    check(read_live() == old, "The live file changed. Retry after closing the game.")
    expected = (f'test "$(sha256sum Engine.ini | cut -d" " -f1)" = {digest(old)}'
                if old is not None else "test ! -e Engine.ini")
    if new is None:
        shell(f'cd {FOLDER} && {expected} && rm Engine.ini')
    else:
        import tempfile
        staged = ".wuwa-" + secrets.token_hex(8) + ".tmp"
        with tempfile.TemporaryDirectory() as folder:
            local = Path(folder) / "Engine.ini"
            local.write_bytes(new)
            try:
                adb("push", str(local), FOLDER + "/" + staged)
                idle()
                shell(f'cd {FOLDER} && {expected} && '
                      f'test "$(sha256sum {staged} | cut -d" " -f1)" = {digest(new)} && '
                      f'mv {staged} Engine.ini')
            finally:
                shell(f'cd {FOLDER} && if test -f {staged}; then rm {staged}; fi')
    check(read_live() == new, "Verification failed. The backup was retained.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--restore", type=Path, metavar="BACKUP_FOLDER")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    check(adb("get-state").strip() == b"device", "Connect one authorized Android device")
    idle()
    original = read_live()
    if args.restore:
        dest = args.restore
        prev, installed = (dest / "hashes.txt").read_text().split()
        check(original is not None and digest(original) == installed,
              "The installed file has changed. Review your backup manually.")
        new = None if prev == "absent" else (dest / "Engine.ini").read_bytes()
        check(new is None or digest(new) == prev, "Backup checksum mismatch")
        print("Restore the previous Engine.ini" if new is not None else "Remove only the Engine.ini created by this installation")
    else:
        patch = PATCH.read_bytes()
        new = merge(original or b"", patch)
        if original and re.search(rb"(?im)^\s*dp\.Override\s*=", original):
            print("Existing dp.Override preserved. Check your device profile before continuing.")
        print(len(parse_patch(patch)), "renderer settings selected")
        if new == original:
            print("Already applied.")
            return
    if args.dry_run:
        print("Dry run complete. No files changed.")
        return
    if input("Type YES to change the game configuration: ").strip() != "YES":
        return
    if not args.restore:
        dest = ROOT / ("backup-" + secrets.token_hex(5))
        dest.mkdir(mode=0o700)
        if original is not None:
            (dest / "Engine.ini").write_bytes(original)
        prev = digest(original) if original is not None else "absent"
        (dest / "hashes.txt").write_text(prev + "\n" + digest(new) + "\n")
        print("Keep this private backup folder:", dest.name, flush=True)
    write_live(original, new)
    print("Verified. You can launch WuWa.")


if __name__ == "__main__":
    os.umask(0o077)
    try:
        main()
    except (ValueError, OSError, EOFError, subprocess.SubprocessError) as error:
        sys.exit(str(error))
