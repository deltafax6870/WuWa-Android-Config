"""Check browser/installer parity and reversible changes without touching a phone."""
import contextlib
import importlib.util
import io
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch
import zipfile

ROOT = Path(__file__).resolve().parents[1]


class GeneratorTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        scratch = tempfile.TemporaryDirectory()
        cls.addClassCleanup(scratch.cleanup)
        cls.folder = Path(scratch.name)
        subprocess.run(["node", "tests/generator.cjs", scratch.name], cwd=ROOT, check=True)
        cls.samples = json.loads((cls.folder / "cases.json").read_text())
        with zipfile.ZipFile(cls.folder / "setup.zip") as bundle:
            assert bundle.testzip() is None
            assert set(bundle.namelist()) == {"UE4Game/Client/Client/Saved/Config/Android/Engine.ini",
                                              "apply.py", "README.txt"}
            bundle.extractall(cls.folder)
        spec = importlib.util.spec_from_file_location("installer", cls.folder / "apply.py")
        cls.tool = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.tool)

    def test_browser_matches_installer(self):
        for label, case in self.samples['outputs'].items():
            with self.subTest(case=label):
                actual = self.tool.merge(self.samples['original'].encode(), case['patch'].encode())
                self.assertEqual(actual, case['merged'].encode())
                self.assertEqual(self.tool.merge(actual, case['patch'].encode()), actual)

    def test_reject_invalid_input(self):
        for invalid in ("dp.Override=1", "r.Vulkan.EnableVRS=1", "r.Unknown=2", "r.BloomQuality=1\nr.bloomquality=0"):
            with self.assertRaises(ValueError):
                self.tool.parse_patch(("[ConsoleVariables]\n" + invalid).encode())
        for invalid in (b"hello", b"\0", b"[ConsoleVariables]\n[ConsoleVariables]", b"[Game]\n; WuWa generator begin"):
            with self.assertRaises(ValueError):
                self.tool.merge(invalid, self.tool.PATCH.read_bytes())

    def run_apply(self, *args, answer="YES"):
        with patch('sys.argv', ['apply.py', *args]), patch('builtins.input', return_value=answer), \
                contextlib.redirect_stdout(io.StringIO()):
            self.tool.main()

    def test_apply_and_restore(self):
        # Exercise the exact shell commands in a temporary fake Android directory.
        for initial in (None, b"", self.samples["original"].encode()):
            with self.subTest(initial=initial is None), tempfile.TemporaryDirectory() as tmp:
                base = Path(tmp)
                device = base / 'external'
                device.mkdir()
                dest = device / 'Engine.ini'
                if initial is not None:
                    dest.write_bytes(initial)

                def fake(*args):
                    if args == ("get-state",):
                        return b"device"
                    if args[0] == 'shell':
                        if args[1].startswith('cmd activity'):
                            return b'20 (NONEXISTENT)'
                        return subprocess.check_output(['sh', '-c', args[1]], cwd=base)
                    if args[0] == 'push':
                        self.assertEqual(Path(args[2]).parent,device)
                        Path(args[2]).write_bytes(Path(args[1]).read_bytes())
                        return b''
                    if args[:2] == ('exec-out', 'cat'):
                        self.assertEqual(Path(args[2]),dest)
                        return dest.read_bytes()
                    self.fail(args)
                with patch.object(self.tool,'ROOT',base), patch.object(self.tool,'FOLDER',str(device)), \
                        patch.object(self.tool,'adb',side_effect=fake):
                    self.run_apply('--dry-run')
                    self.run_apply(answer='no')
                    self.assertEqual(dest.exists(),initial is not None)
                    self.assertFalse(list(base.glob('backup-*')))
                    self.run_apply()
                    backup, = base.glob('backup-*')
                    saved = dest.read_bytes()
                    self.assertIn(b'r.Kuro.RadialBlur.Downsample=1',saved)
                    self.run_apply()
                    self.assertEqual(len(list(base.glob('backup-*'))),1)
                    dest.write_bytes(saved+b'\n; manually changed')
                    with self.assertRaises(ValueError):
                        self.run_apply('--restore',str(backup))
                    dest.write_bytes(saved)
                    self.run_apply('--restore',str(backup))
                    self.assertEqual(dest.read_bytes() if dest.exists() else None,initial)

    def test_active_or_unknown_game_state(self):
        for state in ("2 (TOP)", "10 (SERVICE)", "", "unrecognized"):
            with patch.object(self.tool,"shell",return_value=state), self.assertRaises(ValueError):
                self.tool.idle()


if __name__ == '__main__':
    unittest.main()
