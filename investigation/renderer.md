# Renderer investigation and tuning history

The active [Engine.ini](../Android_config/UE4Game/Client/Client/Saved/Config/Android/Engine.ini) contains both passes. The device profile, user preferences, scalability file and two command files were held constant for these passes. Both passes were verified on disk. The only reported gameplay comparison favored Pass 1. No controlled measurement isolates its effect from a different scene, temperature or cache state.

## Community presets

The [engine matrix](data/engine-comparison.csv) and [profile matrix](data/profile-comparison.csv) compare three earlier MediaTek presets, five MediaTek variants from the 4.0 beta, the pre-pass hybrid and the two revisions. Low A and Low B denote different low-end options. Lite denotes the lighter flagship preset in 4.0 and the uncapped mid-range option in 3.7. They are approximate counterparts.

The comparison uses the last textual value for each case-insensitive key, unwraps CVars and omits repeated content roots and texture group structs. Empty cells mean absent. Section precedence and equivalent forms such as False and 0 are not resolved. The first pass analysis counted TextureLODGroups as one additional key in the pre-pass hybrid.

| 4.0 preset | Engine keys | Same as pre-pass | Different value | New key |
|---|---:|---:|---:|---:|
| Mid | 243 | 134 | 76 | 33 |
| Lite | 232 | 125 | 75 | 32 |
| Flagship | 768 | 552 | 116 | 100 |
| Low A | 145 | 68 | 51 | 26 |
| Low B | 83 | 20 | 35 | 28 |

The mid-range comparison from 3.7 to 4.0 had 126 unchanged keys, 74 changed values, 43 additions and 616 omissions. Omitting an override lets other defaults apply. Among the differences were anisotropy 16 to 4, world loading range 0.6 to 0.2 and a positive streaming mip bias. The mid-range preset requested a different profile. Its 60 FPS setting also differed from the 120 FPS request in the hybrid.

Several optimizations were already requested in the hybrid, including background loading, amortized CPU-to-GPU transfer, culling and pipeline precompilation. Wholesale replacement would have changed the device identity request, texture budget, shading and frame pacing together. No bundled downscaling tool was used.

## Pass 1

[All 14 before and after values](data/pass1.csv) · [Patch](data/pass1.patch)

- Four grass and foliage distance controls moved from 10 to 1. The vegetation density multipliers stayed at 0.7. The static mesh LOD distance factor moved from 0.70 to 1.
- The particle emitter multiplier returned from 2 to 1. Maximum GPU sorting precision was disabled. Individual effects can ignore the spawn multiplier.
- Contact shadow and lens flare quality requests were disabled. The far shadow override returned to zero. Ordinary shadows remained available.
- Fog shading rate moved from 1 to 0.5. The translucent lighting volume changed from 32 to 16 cells per axis, or one eighth as many cells when that path is active.
- World loading range moved to 0.8 as a less aggressive trial than the beta’s 0.2. Extra priority for retaining mesh LODs was removed. Look for traversal hitches or late scenery.

The matching client contained 13 of the 14 names in the targeted search. The standard foliage cull distance name remained unconfirmed. Values already present in other sections were mirrored under ConsoleVariables. The original texture groups, character detail, Vulkan buffer robustness request and main resolution remained intact.

## Pass 2

[All 17 choices with registration evidence](data/pass2.csv) · [Patch](data/pass2.patch)

The second pass adds 16 names absent from the four saved INIs and the 20 INIs in the beta archive. Water reflection steps were the sole existing setting adjusted, from 32 to the initial client value of 16.

| Area | Requested change | What to inspect |
|---|---|---|
| Combat | Limit radial blur to a mobile long edge of 1280, use a Niagara blur divisor of 4, split color dispersion, reduce distortion resolution and skip separate translucent blur | Softer or differently colored effects during bursts |
| Lighting | Reduce the volumetric lighting step count from a compiled 32 to 16 and ambient occlusion angles from 2 to 1 | Banding or noise around contact edges |
| Shadows | Request 1024 instead of the compiled 2048 limits, with a 96 MB whole-scene cache budget instead of 150 MB | Edge shimmer, cache misses and redraws |
| Reflections | Budget one planar capture per frame, request a 60 percent ceiling for eligible mirrors and reduce water trace steps | Stale mirrors and incomplete water reflections |
| Foliage | Reduce four mobile grass and far foliage cutoffs while leaving nearby and building cutoffs alone | Vegetation appearing late during fast movement |

The lower shadow cache budget does not prove 54 MB was released. A quarter of the maximum shadow texels applies to a map actually shrinking from 2048 square to 1024 square. Smaller existing maps may see no change. SingleActive planar reflection controls may have no effect on the legacy path. The percentage ceiling applies when the reflection’s dynamic resolution path is off. It does not resize the main view.

## How the binary evidence was read

The saved ARM64 client library matched its APK split by SHA-256. The library digest was `8bc4f94d1cf52a5416de5c537f5e1c99c626f1dad6fe7101df4269159ff7331f`. Offsets in the tables refer only to that file and build. No executable bytes, assembly listings or extracted help strings are distributed.

1. Search read-only data for null-terminated renderer and runtime names. Keep a case-insensitive index of names, offsets and text encoding. The [filtered inventory](data/renderer-inventory.csv) has 4,107 candidate names. It is a research index, not a list of settings to install.
2. Compare those names with saved values and MediaTek presets. An absent INI override can still be enabled by the engine.
3. Locate references to the names and check nearby console registration calls. The scan found 2,648 registration-pattern references for 2,637 distinct names. Read immediate arguments where clear. For selected reference-backed controls, inspect the typed data initializer or use the client’s own parameter description.
4. Review the selected variables individually. The Pass 2 table supersedes the automated inventory for those rows. Registration, initial values, active platform support, and actual frame-time impact require different evidence.

Inventory columns identify the literal’s file offset, whether the key was saved in the trial and found in the scanned beta set, registration reference addresses, possible initial arguments and raw flag values. A question mark means an argument was unresolved. A blank registration column means no matching pattern was detected. Multiple hits are separated by slashes. These estimates can include false positives. Do not apply them in bulk.

The client already initialized adaptive Niagara samples, dirty-rectangle cropping and pass optimizations as enabled. The inspected I/O variable was `s.IoDispatcherBufferMemoryMB`, initialized to 8. Neither a similar beta spelling with an extra Size nor an older lowercase-L spelling proves that a larger buffer was allocated. No I/O budget was changed.

## Compare or undo a pass

Work in a disposable checkout. The following commands affect only the local copy of Engine.ini. From the repository root, inspect the change first. Run the last command only when you want the earlier file.

```sh
git apply --reverse --check investigation/data/pass2.patch
git apply --reverse investigation/data/pass2.patch
```

The result should hash to `0e45d9d20598138d6759403048fbb188990a0b4baeccaaa98b207a43fdc396f8`. To obtain the pre-pass hybrid, reverse pass1.patch after reversing Pass 2. Apply the patches in numerical order to return to the published snapshot. The verifier checks the published revision only.

The generated Vulkan program binary cache was cleared separately after Pass 2. The cache version marker and configuration were preserved. A cold-cache run can include additional pipeline creation work. Compare warm runs at similar temperatures before attributing a change to the configuration.
