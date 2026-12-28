# Startup, profiles and resource tiers

## What the client read

Times below are seconds after invoking the launcher. The two cold launches preceded restoration of the command files. The last column comes from a separate cold launch after restoring both. A dash means no matching access was seen in the observation window.

| File | First | Restart | With commands |
|---|---:|---:|---:|
| Client/UE4CommandLine.txt | — | — | 1.818 |
| UE4CommandLine.txt at the UE4Game root | — | — | — |
| MountResource_SD.txt | 8.146 | 8.258 | 8.099 |
| MountResource_HD.txt | — | — | — |
| Engine.ini | 10.135 | 10.237 | 10.118 |
| Scalability.ini | 10.253 | 10.372 | 10.323 |
| DeviceProfiles.ini | 10.258 | 10.379 | 10.331 |
| GameUserSettings.ini | 10.260 | 10.383 | 10.334 |
| LocalStorage.db | 13.160 | 13.295 | 13.607 |
| DeviceStorage.db | 13.161 | 13.295 | 13.608 |

The observer used filesystem events outside the game. Delivery time is approximate and events can coalesce. During a separate graphics-menu window, the two databases showed 71 and 10 access events respectively. GameUserSettings.ini had a writable close. No fresh read of the four INIs was observed in that window. A writable close alone does not show that bytes changed.

Both restored command files matched the original backup. A control read after observation registered both files, so the absence of a top-level access was meaningful for that launch. The Client-level file contains the profile request alone. The root-level file also requests a managed runtime. These observations do not demonstrate that the extra flag was used.

[First launch](data/boot.csv) · [Restart](data/restart.csv) · [Graphics menu](data/graphics.csv) · [Commands restored](data/command-line.csv)

## Why downloaded assets and the selector can disagree

The older installation contained 15 HD mount lists. The fresh snapshot showed 15 SD lists and no HD list. A package-name comparison found 64 of 64 expected SD packages and none of the 64 previous HD package names. The stored tier changed from 2 in the earlier backup to 1 in the fresh installation. An HD download manifest can be present before the HD assets arrive. Total storage size alone is ambiguous.

The tier row was reported visible after progressing through the opening story. That observation does not isolate the cause. Story progress, launcher state and the in-world settings view were not varied independently. The downloadable config neither sets the tier database nor contains game resources.

### Launcher revision 4.0.12

Static examination of the Android client and managed launcher identified the following relationships. These are descriptions of the control flow, with no extracted executable code.

- The download view checks mobile status, the tier feature and whether more than one tier is available. The remote-info constructor initialized the feature to true. The live flag was not measured.
- The Android category calculation uses the active Unreal profile’s immediate parent name. It falls back to the profile’s own name when there is no parent. The branch examined did not use DeviceScore. A different classifier uses a numeric score on iOS.
- The native profile selector can consult GPU family, graphics APIs, OS and configuration rules. A named profile request can precede fallback matching. No standalone rule file was found in the inspected package locations. No winning profile name was observed directly at runtime.
- The active selection, list of available tiers, preferred download and actual mounted resources are separate decisions. The download view does not establish what gates a row inside the running game.

| Returned Android name | Category | Available downloads | Recommended |
|---|---:|---|---|
| Android_Lowest | 5 | SD | SD |
| Android_Low | 6 | SD and HD | SD |
| Android_Mid | 7 | SD and HD | HD |
| Android_High | 8 | SD and HD | HD |
| Android_VeryHigh | 9 | SD and HD | HD |
| Unrecognized name | 6 | SD and HD | SD |

The examined mobile mapping used 1 for SD and 2 for HD. UHD had an identifier but did not appear in this Android offering. The Mali profile in this snapshot declares Android_VeryHigh as its parent. Neither the parent declaration nor DeviceScore=3200 proves that HD was selected. The reported Medium LOD ceiling coincided with the SD snapshot. This investigation did not resolve the code that set the LOD menu limit.

## Competing settings

| Setting | Requests observed | How to interpret it |
|---|---|---|
| Frame pacing | 90 in an older profile, 120 in this profile, 60 in saved preferences | An experiment with an uncapped user limit and pace 120 was followed by another 60/60 snapshot. The active writer and eligibility rule remain unknown. |
| System game override | 120 FPS requested | Android’s target does not guarantee the engine submits 120 frames. |
| Shadows | Profile group 2, user group 3 | The tier-two block requests three mobile cascades, while Engine.ini requests two. |
| Vegetation | Density 0.7 in engine overrides, higher values in tier four | The saved foliage group is one. Group four may never be selected. |
| Post-processing | AA quality 6 and 4, bloom 0 and 1 | Tier selection and application order matter. |
| HDR | Engine output enabled, saved display preference disabled | Intermediate HDR rendering and physical display output are distinct. |

The native maximum-FPS getter refers to t.MaxFPS. It does not identify who writes the limit. The stored CustomFrameRate value of 3 is left uninterpreted. The [early frame samples](data/startup-fps.csv) include transitions, zero readings and invalid GPU time markers. They are not a sustained benchmark.
