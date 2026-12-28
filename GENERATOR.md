# Android config generator

Open the repository’s **Website** link in the GitHub About panel. For offline use, download the repository ZIP, extract it and open [docs/index.html](docs/index.html) in a modern browser. Keep the other files in that folder next to it.

**[Join the modding Discord ↗](https://discord.gg/BbTHFQVJ4)** for the ongoing preset work, original mod releases and community feedback.

## Pick a device and preset

1. Choose your chipset or GPU. Use **Other / unknown Android device** if you are unsure. These are starting suggestions, not automatic hardware detection.
2. Select a graphics preset. You can switch from the suggestion to any other tier. **Universal** starts with no preset overrides and applies just the selected passes. Use Universal when you want to keep the rest of a modder’s own preset.
3. Leave both passes on to apply the 14 world and streaming changes and the 17 lighting, vegetation and effects changes. Turn either off to isolate it. Turning both off is useful when testing a base preset. A completely empty selection cannot be downloaded.
4. Review the generated values. The preview contains the exact patch included in the ZIP. No game files go to a server.

| Starting preset | Graphics choices |
|---|---|
| Universal | Only the selected optimization passes. Works as a starting point for unlisted hardware. |
| Low A | Low filtering cost, less post processing and on-demand streaming. |
| Low B | Drops standard shadows and screen-space reflections. |
| Mid-range | Moderate effects, fourfold anisotropic filtering and up to two standard cascades. |
| Flagship Lite | Stronger reflections and filtering with a smaller effects budget than Flagship. |
| Flagship | Higher effects quality and filtering. Start lower if the phone already throttles. |

These are portable adaptations of the [4.0 beta graphics values](investigation/data/engine-comparison.csv). They use an explicit subset of the original controls and cap the portable cascade request at four. The MediaTek and Snapdragon versions differ mainly in profile overrides and vendor-specific switches. Those are deliberately excluded. Different chipsets can therefore share an identical patch. The recommendation is a heuristic. The only device family with prior gameplay observations here is G61x, using the [original snapshot](Android_config/UE4Game/).

The order is base preset, Pass 1, then Pass 2. Later choices win for the same key. A disabled pass supplies no overrides of its own, but a base preset may include some of the same settings. The generator does not force a frame rate, profile, renderer, screen size, thermal policy, texture group, resource tier or game language. It cannot supply HD assets. Custom variables may be ignored by a different game version or quality level.

## Apply on a phone with ADB

The **Download setup ZIP** button includes a portable Engine.ini patch, a Python installer and instructions. The extracted patch is intentionally small. Do not overwrite a populated Engine.ini with it.

- Install Python 3.9+ and [Android platform tools](https://developer.android.com/tools/releases/platform-tools) on the computer. Make sure the adb command is on your PATH. Enable USB debugging on one Android device and authorize your computer.
- Start the **global** game client at least once so it creates its folders. Exit the game and wait for it to close. Extract the ZIP into a separate folder and open a terminal there.
- Run the following commands. On Windows you can substitute `py -3` for `python3`.

```sh
python3 apply.py --dry-run
python3 apply.py
```

Review the requested change and type `YES` to proceed. The script reads only the global client’s Engine.ini, makes a private local backup, writes through a temporary file in the game folder and checks the result. It refuses to act if the game is active, the device is ambiguous, storage is inaccessible or the file changes during the operation. Android builds that deny ADB access to this directory need the manual route. It does not request root, close the game or grant permissions.

Keep the extracted folder and backup together. To undo, replace `backup-FOLDER` with the printed directory name.

```sh
python3 apply.py --restore backup-FOLDER
```

Restore verifies both the backup and the installed file. If the game has rewritten the latter, compare it manually with your backup. If there was originally no Engine.ini, restore removes only the unchanged file created by the installer. Keep private backups out of public repositories.

## Apply without ADB

Choose **Merge local INI** and select an existing Engine.ini, including one from a compatible community preset. Download the merged copy. The original is untouched. The setup ZIP always contains the generic patch and never your imported file.

Supported browsers also offer **Apply in a local folder**. Select a directory containing Engine.ini. After confirmation, the browser creates and checks a neighboring backup before writing and checking Engine.ini. To undo this operation, restore the contents of that backup. This feature can edit only a folder the browser can actually access. A browser on a PC cannot normally write through an Android MTP listing.

Close the game before changing any live files. Keep the original and copy the merged file into this directory using a file manager with access.

```text
Android/data/com.kurogame.wutheringwaves.global/files/UE4Game/Client/Client/Saved/Config/Android/
```

Both merge methods keep unrelated lines, line endings in standard LF or CRLF files and the UTF-8 byte order mark. Managed overrides go into a labeled block in ConsoleVariables. Replaced assignments are retained as comments and restored before switching presets. Avoid editing inside the generated block. Existing device overrides survive a merge. Check dp.Override in Engine.ini and any -DeviceProfile requests in both UE4CommandLine.txt files before moving an older configuration to another device. Do not share your personal configuration or backup.

## Build and verify

[tools/build_generator.py](tools/build_generator.py) reads the CSV evidence, selects portable keys and embeds the [installer](tools/apply.py) in the browser catalog. [docs/generator.js](docs/generator.js) contains the recommendations, merge policy and ZIP writer. No package installation is required. With Python 3.9+ and Node 18+, run these commands from the repository root.

```sh
python3 tools/build_generator.py --check
python3 tools/verify.py
python3 tests/test_generator.py
```

After intentionally changing presets or the installer, run `python3 tools/build_generator.py` and review the catalog diff. The tests check every preset/pass combination, browser and installer agreement, ZIP integrity, repeated merges and backup/restore in simulated storage. They never connect to a phone.
