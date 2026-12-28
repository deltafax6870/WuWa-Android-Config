# Frame time, memory and capture

**These are diagnostic runs from before the tuning passes.** They do not establish the FPS gain from either patch. The tested graphics processor was a Mali-G610 MC4. Android reported 7,562,672 KiB of usable RAM. Each run has its own time origin.

## Presentation and clocks

| Window | Game FPS | 95th percentile interval | GPU frequency residency at 1010 MHz | Mean GPU busy | Mean big CPU clock | FPSGo target |
|---|---:|---:|---:|---:|---:|---:|
| Before capture | 44.1 | 25.2 ms | 98.62% | 95.8% | 1.33 GHz | 45 |
| First 37 s of capture | 36.1 | 41.7 ms | 99.75% | 98.2% | 2.02 GHz | 120 |
| First window after capture | 27.2 | 50.0 ms | 98.24% | 89.9% | 1.09 GHz | 120 |
| Second window after capture | 28.4 | 50.0 ms | 99.02% | 94.7% | 1.03 GHz | 120 |

Overlapping presentation timestamps were deduplicated on the game’s SurfaceView. During recording, five unobserved boundaries excluded about 0.96 seconds. The 36.1 FPS calculation covers 36.03 observed seconds. FPSGo separately averaged 35.4 FPS in that window. The whole 77.64-second recording contained 2,457 frames at 31.63 FPS and averaged 21.94 Mb/s.

The [sampled clocks](data/clocks.csv) show a big-core policy ceiling change from 1.8 to 2.2 GHz during capture, without a sustained recovery. Frequencies above are time-weighted from policy counters. GPU residency divides by accounted operating-point time, which can exclude idle time. The GPU was near its available ceiling. Scene complexity, scheduling, bandwidth and accumulated heat remain possible contributors. No matched replay isolated capture overhead.

In a separate cross-check, the average of ten game-specific FPSGo samples was 39.70 FPS. SurfaceFlinger showed 242 presented frames over about 6.08 seconds, or 39.83 FPS. A compositor, overlay or panel can report 120 while the game delivers far fewer updates. Capture FPS is another independent measurement.

## Thermal behavior

The separate [CPU floor experiment](data/cpu-floor.csv) observed a change from a 400 MHz minimum to a 1,400 MHz minimum on the two large cores. Switching it off restored 400 MHz. At a maximum shell reading of 42.56 °C the helper released the extra request. The system can still impose transient frequency changes. There is no controlled FPS result for the higher minimum.

Battery, skin, maximum shell and SoC temperatures are different sensors. One reading paired a 42 °C battery with a 44.16 °C skin sensor. The observed skin policy reported moderate throttling at 43 °C and severe at 44 °C. These limits are specific to that system. The cached status sometimes lagged the current sensor. No thermal protection was disabled during these measurements.

## Memory and process exits

[Stationary game measurements](data/memory.csv) · [Live capture measurements](data/recording-memory.csv)

Forty observations covered 311 seconds in the same foreground game process with screen capture off. Short synthetic encoder tests ran during part of the observation. Figures below are MiB. On this system total proportional set size included graphics and proportional swap. Do not add those components again. Swap attribution is a logical footprint rather than the physical size of compressed RAM.

| Counter | Start | Peak | End |
|---|---:|---:|---:|
| Game total PSS | 4410.2 | 4571.2 | 4455.6 |
| Game PSS excluding swap | 2797.6 | 2797.6 | 2345.4 |
| Game swap PSS | 1612.7 | 2265.9 | 2110.2 |
| Graphics | 1308.6 | 1370.7 | 1360.5 |
| Native allocated | 1044.7 | 1049.3 | 1045.5 |
| Java allocated | 10.5 | 10.5 | 10.2 |
| Recorder total PSS | 24.2 | 27.3 | 27.2 |

Total game PSS ended 45.4 MiB higher, while resident PSS excluding swap fell about 452 MiB. Native allocation changed by less than 1 MiB. This sample does not establish a persistent leak. Repeated combat or traversal could produce different behavior. A separate system snapshot showed roughly 1.14 GiB of physical compressed RAM holding 2.46 GiB of logical swap.

Android attributed four recorder exits to low memory, including two during captures of about 47 and 43 seconds. The game itself also had a low-memory exit. Earlier exceptions came from a denied foreground service start. Exit records identify the termination reason without identifying a particular leaking allocation.

## Encoder and image quality

- Early camera and settings checks distinguished a 2412 × 1084 panel and screenshot size from internal rendering and scaled previews. A native-size PNG alone cannot establish the scene’s shading resolution. One early 20.305-second AVC capture held 681 frames. Its post-warmup cadence was about 31.5 FPS.
- The [older clip series](data/earlier-encoder.csv) and [native HEVC timeline](data/live-encoder.csv) contain full-second bins. The HEVC test requested 30 Mb/s CBR at 60 FPS. The saved 56.21 seconds averaged 27.58 FPS and 3.85 Mb/s video. The first seven seconds averaged 24.8 Mb/s. Much of the later imagery changed little. The longest video interval was 1.927 seconds. Audio packets remained continuous. A target bitrate does not guarantee filler data or repeated frames.
- [Initial hardware codec reports](data/encoder.csv) cover 20 short synthetic tests. A later matrix added 720p30 and checked 24 combinations of H.264, HEVC, CBR, VBR, dimensions and target bitrates. It verified both complete and truncated streams. These are compatibility checks, not sustained performance claims.
- A private encoded-packet journal allowed a fresh test process to recover about 2.78 seconds of video and 2.84 seconds of audio after interruption. The following live 2404 × 1080 H.264 run saved 131.157 seconds, 2,713 frames and 326,692,101 bytes. It achieved 20.69 FPS and 19.74 Mb/s while the phone was throttled. The recorder survived capture and export. The first memory sample was about 11 seconds into capture.

## Repeatable comparison

Start with a cool device, identical game preferences, the same scene and the same camera direction. Separate the first run after a cache change from warm runs. Alternate revisions, repeat the same route and combat sequence, and keep recording disabled during the first comparison. Compare frame intervals and visible artifacts alongside FPS. Repeat with recording enabled to measure its marginal cost. Keep the scene, capture profile and thermal state in the results.
