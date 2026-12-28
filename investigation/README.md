# Investigation guide

The strongest evidence here is the installed configuration readback, the time-ordered observations and the measured frame intervals. The weakest is inferring a setting’s effect from its name. This distinction matters when comparing community presets.

| Investigation | What it answers |
|---|---|
| [Startup, graphics and resource selection](startup.md) | Which files were accessed, what controls the download chooser, and why the 120 FPS request can coexist with a 60 FPS limit. |
| [Renderer settings and revisions](renderer.md) | How the older configuration differed from the 4.0 beta, which changes were adopted and how to reproduce either pass. |
| [Frame pacing, memory and recording](performance.md) | What the phone measured during WuWa, which process was under pressure and why a recorder can stop unexpectedly. |
| [Parameter reference](../cvar.md) | Saved values, locations, evidence levels and intended effects across the six files. |
| [Evidence tables](data/) | Numeric measurements and reconstructed configuration comparisons for independent analysis. |

## Sequence of events

1. Compare an earlier backup with a fresh installation and trace two cold launches plus the graphics menu.
2. Compare the 3.7 and 4.0 presets. Restore the custom Mali profile and test the two command-line locations. Check the Android selector and launcher download logic offline.
3. Measure the game surface, GPU operating points, CPU policy, memory, frame capture and thermal behavior. These measurements precede the two optimization passes.
4. Apply the first 14 changes, verify the configuration files and separately clear the generated Vulkan pipeline cache. The tester reported an improvement. Cache rebuilding and scene differences were not controlled.
5. Inspect the matching client library for engine settings and apply 17 further requests. Verify the installed bytes. No reproducible post-Pass-2 benchmark was available at publication.

## Reading the evidence

- A read event shows that a file was accessed. It cannot identify every parser or prove that an individual setting took effect.
- A compiled default is an initializer. A quality preset, startup switch or later in-game decision can replace it.
- Some configuration sections contain settings outside their usual scope. Some names are alternate spellings. Neither a matching name nor an absent search hit settles runtime behavior.
- All timing columns are relative. Different runs do not share a time origin. The curated tables omit raw logs, personal filenames and platform identifiers. They should not be treated as a single synchronized trace.
