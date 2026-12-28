# WuWa Android config generator

**Open the generator from the Website link in this repository’s About panel.** Choose a device or chipset, select a graphics preset and download a ready-to-apply patch for Wuthering Waves 4.0. Both optimization passes are enabled by default. The generator runs in the browser and lets the game choose its GPU profile.

**[Generator and installation guide](GENERATOR.md) · [Offline generator files](docs/) · [Join the modding Discord ↗](https://discord.gg/BbTHFQVJ4)**

The linked Discord is where the community’s mod work is happening. Start there for original presets and feedback.

| What you want | What to use |
|---|---|
| Pick a preset and install it | Download the setup ZIP. Its optional Python installer checks ADB access, backs up Engine.ini and verifies the change. |
| Keep a modder’s existing config | Choose Universal and merge a local Engine.ini. Review any inherited GPU overrides. |
| Compare performance | Switch Pass 1 or Pass 2 off, then repeat the same route with the same temperature and recording state. |
| Reproduce the original G61x experiment | Use the device-specific snapshot below only on compatible hardware. |

The generator offers six bases and 23 hardware choices. The presets are portable adaptations of the beta values. Only the original G61x configuration has been tried on hardware. See the [performance results](investigation/performance.md) for the limitations.

## Original Mali-G61x snapshot

A Wuthering Waves 4.0 graphics configuration for the **Mali-G61x** profile. The aim is to spend less GPU time on distant vegetation, reflections, shadows and combat effects while keeping character detail and the main render size. This is an unofficial, version-specific experiment for the global Android client.

**[Android files](Android_config/UE4Game/) · [Parameter reference](cvar.md) · [Investigation](investigation/README.md) · [Checksums](SHA256SUMS)**

| Question | Finding |
|---|---|
| Which revision is here? | Pass 2, verified by reading the installed files back. The client version was 4.0.0, build 187841781. |
| What worked? | The tester reported better performance after Pass 1. Pass 2 adds 16 previously absent controls and adjusts water reflections. Its incremental FPS benefit has not been measured. |
| Does this unlock 120 FPS? | The profile requests 120, but the saved frame limit and pacing are both 60. Screen refresh, game output and recording FPS are separate. |
| Does this supply HD assets? | No. The game manages the download. The config retains texture quality tier 4 and the existing mip settings. |
| How much was verified? | All six files have checksums. Registration evidence is available for the 17 Pass 2 choices. Individual runtime values were not read. |

### Installing the original snapshot

The snapshot includes a forced GPU profile. **Check compatibility first.** Using an unrelated profile may select inappropriate rendering paths. Updating the game can also change or overwrite the files. The game publisher has not endorsed this project.

1. Exit the game. Back up the corresponding files already in its external files directory, including any command-line files. Record which ones did not exist.
2. Open the global client’s external files directory, normally `Android/data/com.kurogame.wutheringwaves.global/files/` on shared storage. Android may restrict access. Copy only the files you choose to test, preserving their relative paths. Do not replace the complete game folder.
3. For the smallest change to an existing G61x setup, compare your Engine.ini with the [two patches](investigation/renderer.md#compare-or-undo-a-pass). The full snapshot also includes the test setup’s saved display size, language and game preferences. Keep your own GameUserSettings.ini if those differ.
4. Relaunch the game. Allow caches to warm, then compare the same route and attack sequence at similar temperatures. Check distant vegetation, mirror lag, shadow shimmer and distortion around particle effects.

```text
Android_config/
└── UE4Game/
    ├── UE4CommandLine.txt
    └── Client/
        ├── UE4CommandLine.txt
        └── Client/Saved/Config/Android/
            ├── DeviceProfiles.ini
            ├── Engine.ini
            ├── GameUserSettings.ini
            └── Scalability.ini
```

The two command files are distinct. Only the Client-level file showed a read during the observed launch. See the [startup trace](investigation/startup.md) before deciding whether to copy both.

**Rollback.** Close the game and restore your original copies. Remove only files introduced by this experiment that were absent before installation. The historical patches reproduce earlier trial settings. They are not a backup of anyone else’s original settings.

## Verification

Run these from a clean checkout with Python 3.9 or later. The verifier needs no device or network.

```sh
python3 tools/verify.py
sha256sum -c SHA256SUMS
```

The [reference](cvar.md) covers 870 distinct names and the [index](investigation/data/parameters.csv) records 1,006 individual occurrences. It includes the wrapper syntax, repeated content paths, texture groups, scalability sections and startup switches. A name present in an INI can be ignored by the game.

## Scope

The repository contains a browser generator, an optional installer, configuration text, original analysis, sanitized measurements and a verifier. It excludes credentials, device identifiers, player data, saves, screenshots, recordings, game binaries, extracted code, proprietary assets and third-party modules. The experiments did not require patching the game executable.
