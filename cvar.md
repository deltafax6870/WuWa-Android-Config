# Android parameter reference

**870 distinct names · 1,006 occurrences · 6 files.** Each row explains one case-insensitive key. The [occurrence index](investigation/data/parameters.csv) keeps the original spelling, exact file, section, line, value and explanation for every assignment and command-line argument. Repeated values are collapsed here. The index includes all 84 content roots and every texture group.

The tables follow the order of first appearance. Search for a name or use the section links. Numbers in the source column are line numbers. A slash between values indicates multiple saved requests. It does not imply which one wins.

## Reading the tables


- **E** [Engine.ini](Android_config/UE4Game/Client/Client/Saved/Config/Android/Engine.ini)
- **P** [DeviceProfiles.ini](Android_config/UE4Game/Client/Client/Saved/Config/Android/DeviceProfiles.ini)
- **U** [GameUserSettings.ini](Android_config/UE4Game/Client/Client/Saved/Config/Android/GameUserSettings.ini)
- **S** [Scalability.ini](Android_config/UE4Game/Client/Client/Saved/Config/Android/Scalability.ini)
- **T** [UE4CommandLine.txt](Android_config/UE4Game/UE4CommandLine.txt)
- **C** [Client/UE4CommandLine.txt](Android_config/UE4Game/Client/UE4CommandLine.txt)

**Evidence** describes the local 4.0 client inspection. These are requests in a snapshot. No label establishes the live value.

| Label | Meaning |
|---|---|
| Pass 2 | Registration reviewed individually. See [compiled defaults and offsets](investigation/data/pass2.csv). |
| Reg | A name reference matched a registration pattern. The pattern can miss or misclassify entries. |
| Name | Found a literal in the scanned renderer names without a matching registration pattern. |
| Field | Configuration, profile or startup field. It may be read outside the console system. |
| Open | No match in the limited inventory. Interpretations are inferred from the name or Unreal convention. The key may be unused or misspelled. |

**Scope matters.** The engine can ignore entries in the wrong section. Some require compiled shaders, desktop rendering paths or hardware support. Numeric enums can differ in Kuro’s fork. The distinction matters especially for FSR, TSR, hair and cloud entries. See [conflicting values](investigation/startup.md#competing-settings) before changing a setting.

**Terminology.** LOD is level of detail. Mips are precomputed texture sizes. CSM is a cascaded shadow map. AO is ambient occlusion. SSR uses existing screen content for reflections. TAA and TSR use earlier frames for smoothing and reconstruction. RHI is Unreal’s rendering hardware interface. PSOs are pipeline state objects. A LUT is a lookup table.

The descriptions combine the saved settings and [client evidence](investigation/renderer.md) with Epic’s [UE4 scalability guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/scalability-reference?application_version=4.27), [streaming guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/texture-streaming-configuration?application_version=4.27), [profile guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-device-profiles-in-unreal-engine) and [console reference](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-console-variables-reference). Newer Unreal documentation is terminology guidance only.

## Jump to a group

- [Engine and drawing](#engine-and-drawing)
- [Mobile rendering](#mobile-rendering)
- [Render scheduling and pipelines](#render-scheduling-and-pipelines)
- [Vulkan](#vulkan)
- [World, foliage and terrain](#world-foliage-and-terrain)
- [Occlusion and surface detail](#occlusion-and-surface-detail)
- [Distance fields and reconstruction](#distance-fields-and-reconstruction)
- [Fog, impostors and Kuro effects](#fog-impostors-and-kuro-effects)
- [Clouds and light shafts](#clouds-and-light-shafts)
- [Mobile shading and water](#mobile-shading-and-water)
- [Reflections and shader cache](#reflections-and-shader-cache)
- [Shadows and mesh detail](#shadows-and-mesh-detail)
- [Skinning, sky and atmosphere](#skinning-sky-and-atmosphere)
- [Screen space and temporal filtering](#screen-space-and-temporal-filtering)
- [Translucency and upscaling](#translucency-and-upscaling)
- [Cloud rendering](#cloud-rendering)
- [Variable shading, virtual textures and water](#variable-shading-virtual-textures-and-water)
- [Streaming and loading](#streaming-and-loading)
- [Animation and particles](#animation-and-particles)
- [Physics, HDR and visibility](#physics-hdr-and-visibility)
- [Interface and tick scheduling](#interface-and-tick-scheduling)
- [Second pass controls and texture groups](#second-pass-controls-and-texture-groups)
- [Device profile and scalability](#device-profile-and-scalability)
- [Saved preferences and startup flags](#saved-preferences-and-startup-flags)
- [Texture field guide](#texture-field-guide)

## Engine and drawing

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `Paths` | 84 roots | E2–85 | Field | Adds content lookup roots. The repeated entries locate engine, client and plugin assets. Keep their order. |
| `Kuro.InteractiveLeavesTickAsync` | `1` | E88 | Open | Moves interactive leaf updates to asynchronous work. |
| `r.AlsoUseSphereForFrustumCull` | `1` | E89 | Name | Adds a bounding sphere test to camera frustum rejection. |
| `r.AllowGlobalClipPlane` | `1` | E90 | Reg | Enables the clipping plane needed by some reflection techniques. May require cooked shaders. |
| `r.AllowLandscapeShadows` | `1` | E91 | Reg | Permits terrain to cast shadows. |
| `r.AllowOctreeParallelUpdate` | `1` | E92 | Open | Allows parallel updates of the spatial tree used to find nearby objects. |
| `r.AllowPointLightCubemapShadows` | `1` | E93 | Name | Allows point lights to use cubemap shadows, potentially rendering six faces. |
| `r.AllowPrecomputedVisibility` | `1` | E94 | Reg | Uses baked visibility data to reject hidden objects where available. |
| `r.AllowStaticLighting` | `1` | E95 | Reg | Permits baked lighting and its shader variants. |
| `r.AllowUseAnyLODAsOcclusionData` | `1` | E96 | Open | Allows a mesh LOD to serve as simplified occlusion geometry. |
| `r.Android.VulkanSetting` | `1` | E97, E923 | Reg | Requests the Android Vulkan path. The client and driver still choose a supported renderer. |
| `r.Android.DisableVulkanSM5Support` | `0` | E98, P2 | Reg | Leaves Vulkan shader model 5 support eligible. This does not select that shader model. |
| `r.AsyncPipelineCompile` | `1` | E99 | Open | Requests background pipeline compilation to reduce first-use stalls. |
| `r.DefaultBackBufferPixelFormat` | `0` | E100 | Reg | Selects the format of the swapchain image. The numeric mapping depends on the renderer. |
| `r.DefaultFeature.AutoExposure` | `1` | E101 | Reg | Sets automatic exposure as the default for new views. |
| `r.DefaultFeature.AutoExposure.ExtendDefaultLuminanceRange` | `1` | E102 | Reg | Expands the exposure range available for bright and dark scenes. |
| `r.DefaultFeature.Bloom` | `0` | E103 | Reg | Sets bloom off by default. Per-view overrides can still enable it. |
| `r.DefaultFeature.LensFlare` | `1` | E104 | Open | Allows default lens flare, though the separate flare quality is zero. |
| `r.DefaultFeature.MotionBlur` | `0` | E105 | Reg | Disables camera motion blur by default. |
| `r.DistanceFieldBuild.EightBit` | `1` | E106 | Reg | Requests lower precision baked distance fields to save space. |
| `r.DynamicMeshElementByParallel` | `1` | E107 | Open | Allows mesh drawing data to be collected concurrently. |
| `r.EarlyZPass` | `2` | E108 | Open | Requests a depth prepass for opaque geometry. Extra geometry work may reduce pixel overdraw. |
| `r.EmitterSpawnRateScale` | `1.0` | E109, E910 | Reg | Scales particle emission for emitters that opt in. One restores the authored rate. |
| `r.EnableGetDynElemsCache` | `1` | E110 | Name | Reuses cached dynamic mesh element data when possible. |
| `r.EyeAdaptation.ExponentialTransitionSpeedDown` | `1.2` | E111 | Open | Controls exponential exposure adaptation in the downward direction. |
| `r.EyeAdaptation.ExponentialTransitionSpeedUp` | `1.5` | E112 | Open | Controls exponential exposure adaptation in the upward direction. |
| `r.EyeAdaptationQuality` | `2` | E113 | Reg | Chooses the eye adaptation algorithm and cost. |
| `r.Filter.Parallel` | `1` | E114 | Open | Allows image filtering work to be scheduled in parallel. |
| `r.FinishCurrentFrame` | `0` | E115 | Reg | Leaves the CPU free to queue work without waiting for every GPU frame to finish. |
| `r.ForwardShading` | `0` | E116 | Name | Leaves the desktop forward renderer unrequested. Mobile shading has separate switches. |
| `r.FrustumCullNumWordsPerTask` | `24` | E117 | Name | Groups visibility bitset words per culling task. Larger groups reduce scheduling overhead. |
| `r.GTSyncType` | `1` | E118 | Name | Chooses the game thread’s synchronization point relative to render submission. |
| `r.HeightFieldShadowing` | `1` | E119 | Name | Allows height fields to contribute to shadows. |
| `r.HFShadowAverageObjectsPerCullTile` | `4` | E120 | Open | Estimates how many height-field objects fit in a shadow culling tile. |
| `r.HFShadowQuality` | `1` | E121 | Name | Chooses height-field shadow fidelity. |
| `r.HighQualityLightMaps` | `1` | E122 | Open | Enables more detailed baked lighting textures if included in the build. |
| `r.Histogram.UseAtomic` | `1` | E123 | Open | Uses atomic operations to accumulate the image luminance histogram. |
| `r.HLOD` | `1` | E124 | Open | Allows distant object groups to use merged proxy meshes. |
| `r.IndirectLightingCache.Quality` | `1` | E125 | Open | Chooses the quality of cached indirect lighting on movable objects. |
| `r.Kuro.ActorCullingVolumeEnable` | `1` | E126 | Reg | Enables game-defined volumes that exclude actors from rendering. |
| `r.Kuro.Collision.UseSeparatedBody` | `1` | E127 | Open | Suggests separate physics bodies for collision. The exact split is unknown. |
| `r.Kuro.DisableGlobalGlTransition` | `False` | E128 | Open | Leaves Kuro’s global GL transition path available. Vulkan relevance is unconfirmed. |
| `r.Kuro.EnableCharacterLut` | `1` | E129 | Open | Enables a character-specific color lookup table. |
| `r.Kuro.Input.AxisOptimize` | `1` | E130 | Open | Requests Kuro’s optimized input-axis processing. |
| `r.Kuro.MaterialMobileQualityShoulderRender` | `5` | E131 | Name | Selects a Kuro mobile material tier for shoulder rendering. Tier meanings are unverified. |
| `r.Kuro.NiagaraShaderVersion` | `5` | E132 | Reg | Identifies the expected particle shader revision. It cannot generate missing shaders. |
| `r.Kuro.PrefabVersion` | `5` | E133 | Reg | Identifies the expected prefab content revision. |
| `r.Kuro.ShaderVersion` | `5` | E134 | Name | Identifies the expected Kuro shader revision. Changing it may invalidate caches. |
| `r.Kuro.WaterRainDrop` | `1` | E135 | Open | Enables rain impacts on water. |
| `r.LightFunctionQuality` | `1` | E136 | Reg | Controls projected light patterns such as animated light masks. |
| `r.LightPropagationVolume` | `1` | E137 | Reg | Allows light propagation volumes for indirect lighting on supported paths. |
| `r.LUT.Regenerate` | `1` | E138 | Open | Requests regeneration of a color lookup table. |
| `r.MaxAnisotropy` | `16` | E139 | Reg | Caps anisotropic texture filtering for surfaces viewed at an angle. |
| `r.MaxQualityMode` | `1` | E140 | Open | Requests a high quality rendering preset that may increase cost. |
| `r.MeshDrawCommands.DynamicInstancing` | `1` | E141 | Reg | Combines compatible mesh draws into instanced submissions. |
| `r.MeshDrawCommands.ParallelPassSetup` | `1` | E142 | Reg | Schedules mesh pass preparation across worker threads. |
| `r.MeshDrawCommands.UseCachedCommands` | `1` | E143 | Reg | Reuses prepared mesh draw commands instead of rebuilding them every frame. |

## Mobile rendering

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.Mobile.AllowDeferredShading` | `1` | E144 | Open | Allows the mobile deferred lighting path when packaged and supported. |
| `r.Mobile.AllowDistanceFieldShadows` | `0` | E145 | Reg | Disables mobile distance-field shadow support. |
| `r.Mobile.AllowFrameBufferFetch` | `1` | E146 | Open | Permits reading the current framebuffer in a shader on compatible hardware. |
| `r.Mobile.AllowMovableDirectionalLights` | `1` | E147 | Reg | Allows dynamic directional lights such as a moving sun. |
| `r.Mobile.DisableVertexFog` | `1` | E148 | Name | Suppresses per-vertex mobile fog. Other fog passes are independent. |
| `r.Mobile.EarlyZPass` | `2` | E149 | Open | Chooses mobile depth prepass coverage. |
| `r.Mobile.EnableCloth` | `true` | E150 | Open | Permits cloth rendering on mobile. Physics simulation has a separate control. |
| `r.Mobile.EnableMovableLightCSMShaderCulling` | `1` | E151 | Open | Avoids cascaded-shadow shader work on receivers outside movable light coverage. |
| `r.Mobile.EnableMovableSpotlightShadows` | `1` | E152 | Open | Allows movable spotlights to cast mobile shadows. |
| `r.Mobile.EnableMovableSpotlights` | `1` | E153 | Name | Permits mobile lights with movable spotlight cones. |
| `r.Mobile.EnableNoLight` | `0` | E154 | Open | Leaves the no-light rendering variant disabled. |
| `r.Mobile.EnableNoPrecomputedLightingGame` | `1` | E155 | Open | Allows levels without baked lighting data. |
| `r.Mobile.EnergySavingFrameInterpolation` | `0` | E156, P7 | Open | Disables the power-saving frame interpolation path. |
| `r.Mobile.Float16` | `0` | E157 | Open | Requests no explicit half-precision mobile path through this switch. |
| `r.Mobile.Float32RenderTargets` | `0` | E158 | Open | Avoids requesting 32-bit float color targets by default. |
| `r.Mobile.FloatPrecisionMode` | `0` | E159 | Open | Selects the mobile material precision policy. Full-precision overrides may take priority. |
| `r.Mobile.ForceControlRotationComputeShader` | `1` | E160 | Open | Requests a compute path for control rotation. Its exact scope is unclear. |
| `r.Mobile.ForceDepthResolve` | `1` | E161 | Reg | Forces mobile depth data to be resolved for later sampling. |
| `r.Mobile.ForceFullPrecision` | `1` | E162 | Open | Requests full shader precision on mobile, which may raise arithmetic cost. |
| `r.Mobile.Forward.EnableClusteredReflections` | `1` | E163 | Open | Enables clustered reflection lookup on the mobile forward path only. |
| `r.Mobile.ForwardShading` | `0` | E164 | Open | Leaves mobile forward shading off. Shader availability still matters. |
| `r.Mobile.HighQualityMaterial` | `1` | E165 | Reg | Requests higher quality mobile material variants. |
| `r.Mobile.IgnoreDeferredShadingSkyLightChannels` | `1` | E166 | Open | Ignores lighting-channel restrictions for deferred mobile skylight. |
| `r.Mobile.MaxVisibleMovableSpotLightsShadow` | `4` | E167 | Name | Limits visible moving spotlights with shadows. |
| `r.Mobile.MobileUsesExtendedGBuffer` | `True` | E168 | Open | Requests additional deferred geometry buffer channels, increasing bandwidth. |
| `r.Mobile.NumDynamicPointLights` | `4` | E169 | Open | Specifies the mobile dynamic point-light count. Other lighting paths can differ. |
| `r.Mobile.OutlineScale` | `1.0` | E170, P8 | Reg | Scales mobile outline thickness relative to the authored value. |
| `r.Mobile.PropagateAlpha` | `0` | E171 | Open | Disables passing the alpha channel through this mobile path. |
| `r.Mobile.StripFrameBufferFetch` | `1` | E172 | Open | Requests stripping framebuffer-fetch variants at build time. Conflicts with allowing them. |
| `r.Mobile.StripNotFrameBufferFetchOnMetal` | `0` | E173 | Open | Retains Metal variants without framebuffer fetch. Usually irrelevant on Android. |
| `r.Mobile.SupportsGen4TAA` | `1` | E174 | Reg | Permits fourth-generation temporal anti-aliasing on mobile. |
| `r.Mobile.UseHalfResDepth32` | `0` | E175 | Reg | Leaves half-resolution 32-bit depth off for this path. |
| `r.Mobile.UseKuroShapeAttenuation` | `1` | E176 | Name | Uses Kuro’s shape-based light attenuation. |
| `r.MobileVolumetricFog.ShadingRate` | `0.5` | E177, E915 | Reg | Requests a lower shading rate for mobile volumetric fog. Check for coarse fog edges. |

## Render scheduling and pipelines

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.MultithreadedLightmapEncode` | `1` | E178 | Open | Uses multiple threads to encode baked lighting maps during production. |
| `r.NormalMapsForStaticLighting` | `1` | E179 | Reg | Includes normal maps in baked static lighting calculations. |
| `r.OctreeMaxNodeDepth` | `16` | E180 | Open | Limits spatial tree subdivision depth. |
| `r.OneFrameThreadLag` | `1` | E181 | Reg | Allows the render thread to trail the game thread by a frame. |
| `r.ParallelBasePass` | `1` | E182 | Open | Parallelizes the base geometry and material pass. |
| `r.ParallelGatherShadowPrimitives` | `1` | E183 | Open | Collects potential shadow casters across workers. |
| `r.ParallelGatherVisualParams` | `1` | E184 | Open | Gathers view-dependent rendering parameters across workers. |
| `r.ParallelGeometryCollectionBatchSize` | `1024` | E185 | Reg | Sets the work chunk size for parallel geometry collections. |
| `r.ParallelInitDynamicShadows` | `1` | E186 | Open | Initializes dynamic shadow work concurrently. |
| `r.ParallelOcclusion` | `1` | E187 | Open | Allows parallel occlusion processing. |
| `r.ParallelOcclusionCull` | `1` | E188 | Name | Runs occlusion rejection across workers. |
| `r.ParallelPrePass` | `1` | E189 | Open | Schedules the depth prepass in parallel. |
| `r.ParallelSceneUpdates` | `1` | E190 | Open | Allows independent scene changes to be processed concurrently. |
| `r.ParallelShadows` | `1` | E191 | Open | Enables parallel shadow drawing. |
| `r.ParallelShadowsNonWholeScene` | `0` | E192 | Reg | Leaves parallel drawing of non-whole-scene shadows disabled. |
| `r.ParallelSingleLayerWaterPass` | `1` | E193 | Open | Schedules the single-layer water pass in parallel. |
| `r.ParallelTranslucency` | `1` | E194 | Name | Parallelizes submission of translucent surfaces. |
| `r.ParallelVelocity` | `1` | E195 | Reg | Schedules motion-vector rendering in parallel. |
| `r.PSO.CompilationMode` | `2` | E196 | Open | Selects a pipeline state compilation policy. Mode numbering is build-specific. |
| `r.RenderTargetPool.AllowMultipleAliasingDiscardsPerFrame` | `1` | E197 | Name | Permits more than one discard per frame for targets sharing memory. |
| `r.RenderTargetPool.TransientAliasingMode` | `2` | E198 | Name | Selects how temporary render targets reuse overlapping storage. |
| `r.RHICmdAsyncCompute` | `1` | E199 | Open | Permits independent compute commands to overlap graphics where supported. |
| `r.RHICmdAsyncRHIThread` | `1` | E200 | Open | Allows asynchronous handling by the graphics interface thread. |
| `r.RHICmdAsyncRHIThreadDispatch` | `1` | E201 | Open | Dispatches work to the graphics interface thread asynchronously. |
| `r.RHICmdBalanceParallelLists` | `1` | E202 | Open | Balances parallel graphics command lists across workers. |
| `r.RHICmdBypass` | `0` | E203 | Open | Retains command list recording rather than issuing every command immediately. |
| `r.RHICmdCombineAcrossDrawcalls` | `1` | E204 | Open | Allows compatible graphics commands to be combined across draws. |
| `r.RHICmdFlushRenderThreadTasks` | `0` | E205 | Reg | Avoids an explicit render-task flush at this control point. |
| `r.RHICmdUseDeferredContexts` | `1` | E206 | Open | Permits deferred command recording contexts. |
| `r.RHICmdUseParallelAlgorithms` | `1` | E207 | Reg | Allows parallel command list algorithms. |
| `r.RHICmdUseThread` | `1` | E208 | Open | Requests a dedicated rendering hardware interface thread. |
| `r.RHIThreadEnabled` | `1` | E209 | Open | Enables the rendering hardware interface thread when the backend supports it. |
| `r.RTRCEnableConvolution` | `1` | E210 | Reg | Suggests a convolution pass for RTRC. The affected renderer is unverified. |
| `r.SceneColorFormat` | `4` | E211 | Reg | Chooses the intermediate scene color format, affecting precision and bandwidth. |
| `r.Sequencer.EnableOldLGUIBindings` | `0` | E212 | Open | Disables legacy LGUI bindings in cinematic sequences. |
| `r.ShaderCompiler.EnableLatestDXC` | `1` | E213 | Reg | Requests a newer DirectX shader compiler during shader generation. |
| `r.ShaderCompiler.ShaderJobDDCCook` | `1` | E214 | Open | Enables derived-data caching of shader jobs when cooking assets. |
| `r.SkinCache.CompileShaders` | `1` | E215 | Open | Includes compute skinning shaders at build time. |
| `r.SkinCache.Mode` | `1` | E216 | Reg | Allows caching of skinned mesh results. |
| `r.SkinCache.RecomputeTangents` | `1` | E217 | Reg | Requests tangent recomputation for eligible skinned meshes. |
| `r.SkipRenderWhenWorldPause` | `0` | E218 | Name | Keeps rendering while the world simulation is paused. |
| `r.StencilForLODDither` | `1` | E219 | Name | Uses stencil information to mask dithered geometry transitions. |
| `r.SupportAtmosphericFog` | `1` | E220 | Reg | Includes atmospheric fog rendering support. |
| `r.SupportPointLightWholeSceneShadows` | `1` | E221 | Reg | Includes whole-scene shadow variants for point lights. |
| `r.SupportStationarySkylight` | `1` | E222 | Reg | Permits a stationary sky light in supported lighting configurations. |
| `r.UseParallelGetDynamicMeshElementsTasks` | `1` | E223 | Reg | Gathers per-view dynamic mesh elements concurrently. |
| `r.UseVisibilityOctree` | `1` | E224 | Name | Uses a spatial tree to speed visibility searches. |

## Vulkan

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.Vulkan.AllowPresentOnComputeQueue` | `1` | E225 | Reg | Permits image presentation on a compute-capable Vulkan queue if supported. |
| `r.Vulkan.AllowUniformUpload` | `1` | E226 | Reg | Allows upload of uniform shader parameters. |
| `r.Vulkan.AsyncComputeQueue` | `1` | E227 | Open | Requests a separate Vulkan asynchronous compute queue where available. |
| `r.Vulkan.CPURenderthreadFramePacer` | `0` | E228 | Reg | Disables the Vulkan render-thread CPU frame pacer. |
| `r.Vulkan.CPURHIThreadFramePacer` | `0` | E229 | Reg | Disables the Vulkan graphics-interface thread CPU frame pacer. |
| `r.Vulkan.DelayAcquireBackBuffer` | `1` | E230 | Open | Defers acquiring a swapchain image until closer to use. |
| `r.Vulkan.Depth24Bit` | `0` | E231 | Reg | Does not request a 24-bit depth format through this switch. |
| `r.Vulkan.DescriptorSetCache` | `1` | E232 | Open | Caches descriptor sets that bind shader resources. |
| `r.Vulkan.DescriptorSetLayoutMode` | `1` | E233 | Open | Selects the Vulkan descriptor layout strategy. |
| `r.Vulkan.DynamicGlobalUBs` | `1` | E234 | Reg | Uses dynamic global uniform buffers to reuse parameter storage. |
| `r.Vulkan.EnableDefrag` | `1` | E235 | Reg | Requests defragmentation of Vulkan memory allocations. |
| `r.Vulkan.EnablePrecompiledShaders` | `1` | E236 | Open | Uses precompiled shader data when packaged. |
| `r.Vulkan.EnableTileHeap` | `1` | E237 | Reg | Requests a tile-local heap on supporting hardware. |
| `r.Vulkan.EnableValidation` | `0` | E238 | Open | Leaves Vulkan validation checks off. |
| `r.Vulkan.EnableValidationLayers` | `0` | E239 | Open | Leaves Vulkan validation layers disabled. |
| `r.Vulkan.EnableVRS` | `1` | E240 | Open | Permits variable-rate shading where the GPU and pipeline support it. |
| `r.Vulkan.ExtensionFramePacer` | `0` | E241 | Reg | Disables the Vulkan extension-based frame pacing path. |
| `r.Vulkan.ForceDXC` | `3` | E242 | Reg | Selects a compiler policy for Vulkan shaders. The numeric mode is unverified. |
| `r.Vulkan.ForcePacingWithoutVSync` | `0` | E243 | Reg | Does not force pacing when vertical sync is off. |
| `r.Vulkan.LazyShaderModuleCleanup` | `1` | E244 | Open | Defers releasing Vulkan shader modules, potentially trading memory for less churn. |
| `r.Vulkan.PipelineCacheFromShaderPipelineCache` | `1` | E245 | Reg | Seeds native pipeline creation from Unreal’s pipeline cache. |
| `r.Vulkan.PipelineLRUCacheEvictBinary` | `1` | E246 | Open | Allows cached pipeline binaries to be evicted by recency. |
| `r.Vulkan.PipelineLRUCacheEvictBinaryPreloadScreen` | `1` | E247 | Open | Allows pipeline binary eviction during preload screens. |
| `r.Vulkan.PresentMode` | `0` | E248 | Open | Chooses the Vulkan presentation mode. Numeric mapping is platform-dependent. |
| `r.Vulkan.PresentWithBatch` | `1` | E249 | Open | Batches presentation with queue submissions where possible. |
| `r.Vulkan.PSOFileHash` | `4660` | E250 | Open | Requests a pipeline-cache hash value. Compatibility with the installed cache is unknown. |
| `r.Vulkan.RHIThread` | `2` | E251 | Open | Selects a Vulkan submission thread policy. Exact mode meanings are unverified. |
| `r.Vulkan.RHIThreadEnabled` | `1` | E252 | Open | Requests a dedicated graphics API thread for Vulkan. |
| `r.Vulkan.ShaderLibrary` | `1` | E253 | Open | Looks for compiled shader libraries packaged with the game. |
| `r.Vulkan.ShaderOptimization` | `1` | E254 | Open | Requests optimized Vulkan shaders. Prebuilt shaders may be unaffected. |
| `r.Vulkan.SimultaneousSources` | `3` | E255 | Open | Suggests a concurrency limit for Vulkan sources. The resource type is uncertain. |
| `r.Vulkan.SubmitOnEndOfFrame` | `0` | E256 | Open | Avoids forcing a submission at every frame boundary. |
| `r.Vulkan.UseRealUBs` | `1` | E257 | Reg | Uses native Vulkan uniform buffers instead of an emulation path. |
| `r.Vulkan.UseSingleQueue` | `0` | E258 | Reg | Allows multiple hardware queues if available. |

## World, foliage and terrain

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `wp.Runtime.GridLoadingRange` | `18000` | E259 | Open | Sets the base loading radius for partitioned world cells. |
| `wp.Runtime.KuroMobileStreamingScale` | `1.0` | E260 | Open | Scales mobile streaming distances in Kuro’s world manager. |
| `wp.Runtime.KuroRuntimeStreamingRangeOverallScale` | `1.0` | E261 | Open | Scales the overall range of Kuro’s runtime streaming system. |
| `wp.Runtime.KuroRuntimeUseCustomLoadingRangeSetting` | `1` | E262 | Open | Allows the game to supply custom world loading ranges. |
| `wp.Runtime.LoadingRangeScale` | `0.8` | E263, E918 | Reg | Scales the requested world loading radius. Lower values may increase scenery pop-in. |
| `wp.Runtime.MaxLoadingStreamingCells` | `4` | E264 | Open | Limits the number of world cells loading concurrently. |
| `wp.Runtime.PlannedLoadingRangeScale` | `1.0` | E265 | Reg | Scales the distance for anticipatory world loading. |
| `wp.Runtime.PlannedLoadingRangeScaleExtra` | `1.0` | E266 | Reg | Adds a second multiplier for planned cell loading. |
| `wp.Runtime.SoraGridBlackListHeight` | `30000` | E267 | Open | Suggests a height threshold for excluding Sora grid cells. Units are unconfirmed. |
| `foliage.CullDistanceScale` | `1.0` | E270, E905 | Open | Scales the cutoff distance on participating foliage types. |
| `foliage.DensityScale` | `0.7` / `2.0` | E271, S9 | Reg | Multiplies vegetation instance density. The level-four scalability block uses a different multiplier. |
| `foliage.DensityScaleLOD.DensityType` | `1` | E272 | Open | Chooses the density calculation for distance-based vegetation detail. |
| `foliage.DensityScaleLOD.DistanceScale` | `1` | E273, E907 | Reg | Scales distances at which vegetation density changes. |
| `foliage.DensityScaleLOD.DistanceType` | `1` | E274 | Reg | Selects a distance calculation for vegetation density LOD. |
| `foliage.DensityScaleLOD.DrawCallOptimize` | `1` | E275 | Open | Requests draw-call optimizations when density changes. |
| `foliage.DensityScaleLOD.Switch` | `1` | E276 | Open | Enables the distance-sensitive density system. |
| `foliage.DensityType` | `1` | E277 | Open | Selects how base vegetation density is classified. |
| `foliage.LODDistanceScale` | `1.0` | E278, E906 | Reg | Controls when foliage switches to cheaper geometry. |
| `Foliage.LODBias` | `0` | E279 | Open | Offsets foliage detail indices. Zero adds no bias. |
| `foliage.MinimumScreenSize` | `0.01` | E280 | Reg | Culls instances whose projected area is below this threshold. |
| `grass.AnimationRate` | `60` | E281 | Open | Sets the grass animation update rate independently of displayed FPS. |
| `grass.CullDistanceScale` | `1.0` | E282, E908 | Reg | Scales how far grass remains visible. |
| `grass.DensityScale` | `0.7` / `2.2` | E283, S10 | Reg | Multiplies grass instances. The level-four scalability block also supplies a value. |
| `grass.DisableDynamicShadows` | `1` | E284 | Reg | Skips dynamic grass shadows, reducing small shadow casters. |
| `Kuro.LandscapeCaptureMoveRender` | `1` | E285 | Open | Requests terrain capture refreshes when its viewpoint moves. |
| `landscape.AllowGrassStripping` | `0` | E286 | Open | Keeps grass data eligible for inclusion when cooking terrain. |

## Occlusion and surface detail

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.AmbientOcclusion.Compute.Smooth` | `1` | E287 | Open | Smooths the compute-based ambient occlusion result. |
| `r.AmbientOcclusion.Denoiser` | `1` | E288 | Name | Requests filtering of noise in ambient occlusion. |
| `r.AmbientOcclusion.Method` | `0` | E289 | Open | Selects the ambient occlusion implementation. Mode numbering may vary. |
| `r.AmbientOcclusionMipLevelFactor` | `0.2` | E290 | Open | Weights lower resolution inputs to the occlusion calculation. |
| `r.AmbientOcclusionLevels` | `2` | E291 | Open | Sets the number of resolution levels used for ambient occlusion. |
| `r.AmbientOcclusionMaxQuality` | `3` | E292 | Reg | Limits the permitted ambient occlusion quality. |
| `r.AmbientOcclusionRadiusScale` | `1.0` | E293 | Open | Scales the distance sampled for nearby occluders. |
| `r.AntiAliasingMethod` | `2` | E294 | Open | Selects temporal anti-aliasing in the standard Unreal mapping. |
| `r.Tonemapper.Sharpen` | `0.3` | E295 | Open | Sharpens the tonemapped image. High values can produce halos. |
| `r.TonemapperSharpen` | `0.3` | E296 | Open | Alternative spelling of the sharpening request. It may be ignored. |
| `r.AOQuality` | `2` | E297 | Open | Selects a general occlusion quality level. |
| `r.AOSpecularOcclusionMode` | `2` | E298 | Open | Chooses how occlusion attenuates reflective light. |
| `r.BBM.Enable` | `1` | E299 | Reg | Enables the custom BBM subsystem. Its scope is unconfirmed. |
| `r.BBM.EnableBatcher` | `1` | E300 | Reg | Requests batched BBM submissions. |
| `r.BBM.EnableMorphBlend` | `1` | E301 | Reg | Enables BBM morph interpolation. |
| `r.BBM.EnableTransitionBlend` | `0` | E302 | Reg | Disables blending across BBM transitions. |
| `r.BBM.LODBias` | `-1` | E303 | Open | Requests a finer BBM detail level through a negative bias. |
| `r.BloomQuality` | `0` / `1` | E304, S5 | Reg | Sets bloom fidelity. An active post-process tier can request a different value. |
| `r.Cache.LimitQuerySize` | `1` | E305 | Open | Restricts the size of cache lookups. The specific cache is unverified. |
| `r.Cache.QueryNodeLevel` | `3` | E306 | Open | Selects the tree level used for cache queries. |
| `r.CapsuleDirectShadows` | `1` | E307 | Reg | Allows capsule proxies to cast direct-light shadows. |
| `r.CapsuleShadows` | `1` | E308 | Reg | Uses simplified capsules to approximate shadows on supported meshes. |
| `r.CapsuleShadowsFullResolution` | `1` | E309 | Reg | Requests full resolution for the capsule shadow pass. |
| `r.Clearacoat` | `1` | E310 | Open | Possibly intended to enable clear-coat materials. The spelling is suspect. |
| `r.ClearCoatNormal` | `1` | E311 | Name | Allows a second normal for the clear-coat layer. |
| `r.ClearCoatRoughReflection` | `1` | E312 | Open | Allows rough reflections on coated surfaces. |
| `r.ComputeSkinCache` | `1` | E313 | Open | Requests computed skinning results to be cached across passes. |
| `r.ContactShadows` | `0` | E314, E912 | Reg | Turns off fine screen-space contact shadows. |
| `r.ContactShadows.NonShadowCastingIntensity` | `0.5` | E315 | Reg | Scales contact darkening from geometry without regular shadows. Requires the contact pass. |
| `r.ContactShadowsLength` | `6.0` | E316 | Open | Sets contact shadow trace length when enabled. |
| `r.ContactShadowsStep` | `16` | E317 | Open | Sets the requested sample count for a contact trace. |
| `r.CullDistanceVolume.Enable` | `1` | E318 | Reg | Uses volumes to hide objects past per-size distances. |
| `r.CustomDepthTemporalAAJitter` | `1` | E319 | Reg | Jitters the custom depth pass to follow temporal anti-aliasing. |
| `r.DefaultFeature.AmbientOcclusion` | `1` | E320 | Reg | Enables ambient occlusion by default. |
| `r.DefaultFeature.AmbientOcclusionStaticFraction` | `1` | E321 | Reg | Applies occlusion to precomputed lighting by default. |
| `r.DetailNormal` | `4` | E322 | Open | Requests a detail-normal quality tier for small surface features. |
| `r.DetailNormal.LODDistanceScale` | `10` | E323 | Open | Scales the distance before detailed surface normals simplify. |
| `r.DetailNormal.ParallelUpdate` | `1` | E324 | Open | Updates detail normals on parallel workers. |
| `r.DetailNormal.Scale` | `10` | E325 | Open | Sets the scale of the secondary surface normal pattern. |
| `r.DetailNormal.Strength` | `0.3` | E326 | Open | Weights the detail normal relative to the base normal. |
| `r.DetailNormal.Triplanar` | `1` | E327 | Open | Projects small normal details along three axes. |
| `r.DetailNormal.TriplanarSharpness` | `2.0` | E328 | Open | Controls the transition sharpness between projection axes. |

## Distance fields and reconstruction

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.DisableDistortion` | `0` | E329 | Reg | Leaves refractive distortion rendering available. |
| `r.DistanceFieldAO` | `0` | E330 | Open | Disables ambient occlusion computed from distance fields. |
| `r.DistanceFieldAOQuality` | `2` | E331 | Reg | Sets distance-field occlusion fidelity if re-enabled. |
| `r.DistanceFieldBuild.Compress` | `0` | E332 | Reg | Disables compression of generated distance-field data. |
| `r.DistanceFieldShadowing` | `0` | E333 | Name | Turns off shadowing based on mesh distance fields. |
| `r.DistanceFields` | `1` | E334 | Name | Permits distance-field data for other effects. |
| `r.DistanceFields.MaxPerMeshResolution` | `64` | E335 | Reg | Limits the voxel resolution used for an individual mesh field. |
| `r.DOF.TemporalAAQuality` | `1` | E336 | Reg | Selects temporal smoothing quality for out-of-focus areas. |
| `r.DynamicGlobalIlluminationMethod` | `2` | E337 | Open | Chooses a dynamic indirect lighting technique where the renderer supports it. |
| `r.FidelityFX.FI.AllowAsyncWorkloads` | `0` | E338 | Open | Disallows asynchronous work for FidelityFX frame interpolation. |
| `r.FidelityFX.FI.Enabled` | `0` | E339 | Name | Disables FidelityFX frame generation. |
| `r.FidelityFX.FI.UseDistortionTexture` | `0` | E340 | Open | Omits a distortion input from disabled frame interpolation. |
| `r.FidelityFX.FSR3.AccumulationAddedPerFrame` | `0.72` | E341 | Open | Controls how quickly FSR builds temporal history if enabled. |
| `r.FidelityFX.FSR3.AdjustMipBias` | `1` | E342 | Open | Allows the upscaler to adjust texture detail selection. |
| `r.FidelityFX.FSR3.AutoExposure` | `1` | E343 | Open | Requests internal exposure estimation for FSR. |
| `r.FidelityFX.FSR3.DeDither` | `1` | E344 | Open | Filters dither patterns before temporal reconstruction. |
| `r.FidelityFX.FSR3.Enabled` | `0` | E345 | Name | Disables the FSR 3 upscaling path. Related controls may be dormant. |
| `r.FidelityFX.FSR3.HistoryFormat` | `0` | E346 | Open | Chooses precision for FSR history buffers. |
| `r.FidelityFX.FSR3.QualityMode` | `3` | E347 | Open | Selects the upscaler’s input quality mode when activated. |
| `r.FidelityFX.FSR3.Sharpness` | `0.15` | E348 | Open | Sets the amount of FSR sharpening. |
| `r.FidelityFX.FSR3.ReactiveMaskReflectionScale` | `0.9` | E349 | Open | Weights reflected pixels when deciding whether to reject history. |
| `r.FidelityFX.FSR3.ReactiveMaskRoughnessBias` | `0.15` | E350 | Open | Offsets roughness when constructing the reactive mask. |
| `r.FidelityFX.FSR3.ReactiveMaskRoughnessScale` | `0.4` | E351 | Open | Scales the roughness contribution to reactive pixels. |
| `r.FidelityFX.FSR3.ReactiveMaskTranslucencyBias` | `0.15` | E352 | Open | Offsets history rejection for transparent regions. |
| `r.FidelityFX.FSR3.ReactiveMaskTranslucencyLumaBias` | `0.05` | E353 | Open | Biases brightness sensitivity for translucent reactive pixels. |
| `r.FidelityFX.FSR3.UseMipBias` | `1` | E354 | Open | Permits FSR-specific texture mip selection. |
| `r.FidelityFX.FSR3.VelocityFactor` | `0.9` | E355 | Open | Scales how motion influences temporal reconstruction. |

## Fog, impostors and Kuro effects

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.FogDensity` | `0.01` | E356 | Open | Sets atmospheric density for fog. |
| `r.FogStartDistance` | `1500` | E357 | Open | Sets where fog begins relative to the camera. |
| `r.FogVisibilityCulling.Enable` | `1` | E358 | Name | Allows sufficiently obscured geometry to be culled. |
| `r.FogVisibilityCulling.Opacity` | `0.15` | E359 | Name | Sets the opacity criterion for fog-based culling. |
| `r.GenerateLandscapeGlData` | `1` | E360 | Open | Requests generated GL data for terrain. Applicability to Vulkan is unknown. |
| `r.GenerateMeshDistanceFields` | `1` | E361 | Reg | Requests mesh distance-field generation during asset preparation. |
| `r.Globalllumination.Denoiser.HistoryConvolution.KernelSpreadFactor` | `3` | E362 | Open | Scales the indirect-light history filter kernel. Check the spelling of the prefix. |
| `r.Globalllumination.Denoiser.HistoryConvolution.SampleCount` | `1` | E363 | Open | Sets the number of samples in that history filter. |
| `r.Globalllumination.Denoiser.PreConvolution` | `1` | E364 | Open | Selects preprocessing for noisy indirect lighting. |
| `r.Globalllumination.Denoiser.ReconstructionSamples` | `2` | E365 | Open | Sets the number of indirect-light reconstruction samples. |
| `r.Globalllumination.Denoiser.TemporalAccumulation` | `1` | E366 | Open | Requests reuse of past indirect lighting results. |
| `r.HighResScreenshotDelay` | `1` | E367 | Open | Sets how many frames high-resolution screenshots wait for stabilization. |
| `r.HZBOcclusion.UseConservativeMipBias` | `0` | E368 | Open | Leaves the conservative depth-pyramid mip adjustment off. |
| `r.imp.SSMbScalelod0` | `0.5` / `0.0` | E369, P9 | Open | Custom scale for the first impostor detail level. Engine and profile disagree. |
| `r.imp.SSMbScalelod1` | `1.5` / `0.25` | E370, P10 | Reg | Custom scale for the second impostor detail level. Engine and profile disagree. |
| `r.imp.wd` | `10000` | E371 | Reg | Undocumented impostor parameter. The unit and meaning of wd are unresolved. |
| `r.InstanceCulling.AllowInstanceOrderPreservation` | `0` | E372 | Name | Allows instance reordering during culling. |
| `r.InstanceCulling.OcclusionCull` | `1` | E373 | Name | Rejects instances hidden behind other geometry. |
| `r.kuro.AllowMaterialControllerGenerateExtraBody` | `0` | E374 | Reg | Disallows additional bodies generated by the material controller. |
| `r.Kuro.EnablePlanarReflection` | `1` | E375 | Open | Requests planar reflections. The exact name was not confirmed in the library. |
| `r.Kuro.Foliage.EnableFoliageCulling` | `1` | E376 | Reg | Enables Kuro’s vegetation rejection logic. |
| `r.Kuro.GlobalLightQuality` | `4` | E377 | Name | Selects a game-specific lighting quality tier. |
| `r.kuro.GrassInteractionFadingSpeed` | `60` | E378 | Reg | Adjusts how quickly displaced grass returns to its normal state. |
| `r.Kuro.InteractionEffect.UseCppWaterEffect` | `1` | E379 | Reg | Selects the native water interaction implementation. |
| `r.Kuro.KuroRenderOpacityInTranslucent` | `0` | E380 | Name | Leaves custom opacity rendering in the translucent pass off. |
| `r.Kuro.LandscapeCaptureDistance` | `500000` | E381 | Name | Sets the distance covered by Kuro’s terrain capture. |
| `r.Kuro.LightFadeTime` | `2.0` | E382 | Open | Controls the time used to fade lights. |
| `r.Kuro.Movie.EnableCGMovieRendering` | `0` | E383 | Name | Disables the named CG movie rendering path. Other playback paths may remain. |
| `r.KuroDownsampleTranslucency` | `0` | E384 | Name | Disables the global reduced-resolution transparency pass. |
| `r.KuroDownsampleTranslucencyFullRes` | `1` | E385 | Name | Requests full-resolution handling in the custom transparency system. |
| `r.KuroDownsampleTranslucencyMaterial` | `1` | E386 | Name | Allows materials to opt into reduced-resolution transparency. |
| `r.KuroDownsampleTranslucencyMode` | `1` | E387 | Open | Selects a transparency reduction mode if that path runs. |
| `r.KuroLod.SetScreenSize` | `1.0` | E388 | Open | Scales Kuro’s projected size criterion for geometry detail. |
| `r.KuroTonemapping` | `3` | E389 | Reg | Chooses Kuro’s color mapping operator. |

## Clouds and light shafts

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.KuroVolumetricCloud` | `0` | E390 | Reg | Disables the custom volumetric cloud path. Its following settings may be idle. |
| `r.KuroVolumetricCloud.BilateralFilterSize` | `12.0` | E391 | Reg | Sets the size of the edge-preserving cloud reconstruction filter. |
| `r.KuroVolumetricCloud.BloomDepthWeightSigma` | `1.5` | E392 | Reg | Weights depth differences during cloud bloom filtering. |
| `r.KuroVolumetricCloud.BloomDistanceWeightSigma` | `3.5` | E393 | Reg | Weights spatial separation during cloud bloom filtering. |
| `r.KuroVolumetricCloud.DepthDistributionScale` | `4.0` | E394 | Open | Redistributes cloud samples along the camera depth axis. |
| `r.KuroVolumetricCloud.Distance` | `32.0` | E395 | Reg | Controls the cloud tracing distance. Units are unverified. |
| `r.KuroVolumetricCloud.GridScale` | `1.5` | E396 | Reg | Scales cloud volume grid dimensions. |
| `r.KuroVolumetricCloud.JitterSampleCount` | `4` | E397 | Open | Sets the number of jittered cloud samples. |
| `r.KuroVolumetricCloud.MobileGridScale` | `1.5` | E398 | Reg | Scales the mobile cloud sampling grid. |
| `r.KuroVolumetricCloud.Step` | `3` | E399 | Reg | Requests a step setting for the custom cloud marcher. |
| `r.KuroVolumetricCloud.UseDirectionalLight` | `1` | E400 | Reg | Allows sunlight to illuminate volumetric clouds. |
| `r.KuroVolumetricCloud.UseLocalLight` | `1` | E401 | Reg | Allows local lights to contribute to cloud illumination. |
| `r.Landscape.KuroLOD0Distance` | `50000` | E402 | Reg | Sets Kuro’s highest-detail terrain distance. |
| `r.LandscapeLOD0DistributionScale` | `2.5` | E403 | Open | Scales the first landscape detail transition. |
| `r.LandscapeLODBias` | `-1` | E404 | Open | Prefers a finer terrain level through a negative bias. |
| `r.LandscapeLODDistributionScale` | `8.0` | E405 | Open | Scales the distribution of subsequent terrain detail bands. |
| `r.LandscapeSubSectionBoundsTolerance` | `10.0` | E406 | Reg | Adds tolerance to landscape subsection visibility bounds. |
| `r.LensFlareQuality` | `0` | E407, E914 | Name | Disables lens flare rendering even if the default feature is enabled. |
| `r.LightShaftBloom` | `0` | E408 | Open | Disables bloom from shafts of light. |
| `r.LightShaftBloomScale` | `0.0` | E409 | Open | Zeroes the intensity of shaft bloom. |
| `r.LightShaftBlurPasses` | `4` | E410 | Name | Specifies how many blur passes to use on enabled shafts. |
| `r.LightShaftColorScale` | `12.0` | E411 | Open | Scales light shaft coloration. |
| `r.LightShaftDepthScale` | `6.0` | E412 | Open | Scales the influence of depth in light shaft shading. |
| `r.LightShaftDownSampleFactor` | `0.25` | E413 | Open | Sets reduced sampling resolution for the shaft buffer. |
| `r.LightShaftFirstPassDistance` | `0.0005` | E414 | Open | Controls the first radial sampling offset for light shafts. |
| `r.LightShaftNumSamples` | `32` | E415 | Name | Sets the light shaft sampling budget. |
| `r.LightShaftOcclusionScale` | `3.0` | E416 | Open | Scales attenuation from obscured light shafts. |
| `r.LightShaftQuality` | `0` | E417 | Name | Disables the main light shaft effect. |
| `r.LightShaftRenderToSeparateTranslucency` | `1` | E418 | Name | Routes shafts into separate translucency when active. |
| `r.MDCFallback.Enabled` | `0` | E419 | Reg | Disables an alternate mesh draw command path. Exact conditions are unknown. |
| `r.MDCFallback.EnabledLOD` | `0` | E420 | Reg | Selects the detail level associated with that fallback. |

## Mobile shading and water

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.MaxCSMRadiusToAllowPerObjectShadows` | `20000` | E421 | Reg | Limits the cascade radius within which separate per-object shadows are allowed. |
| `r.MinScreenRadiusForCSMDepth` | `0.01` | E422 | Open | Skips very small casters in cascaded shadow depth passes. |
| `r.MinScreenRadiusForLights` | `0.015` | E423 | Name | Culls lights below a projected radius threshold. |
| `r.Mobile.AllowDitheredLODTransition` | `1` | E424 | Reg | Allows dithered transitions between mobile mesh detail levels. |
| `r.Mobile.AllowDistanceFieldGI` | `0` | E425 | Open | Disables distance-field indirect illumination on mobile. |
| `r.Mobile.AmbientOcclusion` | `1` | E426 | Open | Enables the mobile ambient occlusion pass. |
| `r.Mobile.AmbientOcclusionQuality` | `3` | E427 | Open | Sets the mobile occlusion fidelity tier. |
| `r.Mobile.AmbientOcclusionShaderType` | `2` | E428 | Open | Selects the mobile occlusion shader implementation. |
| `r.Mobile.AmbientOcclusionTechnique` | `0` | E429 | Open | Chooses a mobile occlusion technique. Its exact mapping is unverified. |
| `r.Mobile.CustomDepthForToonRim` | `1` | E430 | Reg | Uses custom depth to outline stylized rim lighting. |
| `r.Mobile.CustomDepthForTranslucency` | `1` | E431 | Reg | Provides depth data for translucent material effects. |
| `r.Mobile.DynamicPointLightsUseStaticBranch` | `1` | E432 | Open | Uses shader branches instead of separate permutations for dynamic point lights. |
| `r.Mobile.EnableKuroSpotLightsShadow` | `1` | E433 | Name | Allows Kuro’s mobile spotlights to cast shadows. |
| `r.Mobile.EnableLandscapeSSR` | `1` | E434 | Reg | Requests screen-space reflections on terrain. |
| `r.Mobile.EnableStaticAndCSMShadowReceivers` | `1` | E435 | Reg | Lets surfaces receive baked and cascaded shadows together. |
| `r.Mobile.EyeAdaptation` | `1` | E436 | Name | Enables exposure adaptation for mobile views. |
| `r.Mobile.GTAO.Quality` | `3` | E437 | Reg | Sets quality for mobile ground-truth ambient occlusion. |
| `r.Mobile.HBAO.LargeAOFactor` | `4` | E438 | Reg | Weights broad occlusion features in the horizon-based method. |
| `r.Mobile.KuroPostProcess` | `1` | E439 | Reg | Selects the game-specific mobile post-processing path. |
| `r.Mobile.KuroSeparateTranslucency` | `1` | E440 | Reg | Requests a separate Kuro mobile transparency pass. |
| `r.Mobile.LightCullingQuality` | `2` | E441 | Open | Sets how precisely mobile lights are culled. |
| `r.Mobile.LightGridPixelSize` | `16` | E442 | Open | Determines the pixel width of a lighting grid cell. |
| `r.Mobile.LightGridSizeZ` | `64` | E443 | Reg | Sets the number of depth slices in the lighting grid. |
| `r.Mobile.PixelFogQuality` | `1` | E444 | Open | Sets mobile per-pixel fog quality. |
| `r.Mobile.PixelProjectedReflectionQuality` | `2` | E445 | Reg | Sets the quality of mobile pixel-projected reflections. |
| `r.Mobile.SceneObjMobileSSR` | `1` | E446 | Reg | Allows scene objects to contribute to mobile screen-space reflections. |
| `r.Mobile.SSAOHalfResolution` | `1` | E447 | Open | Computes screen-space occlusion at reduced resolution. |
| `r.Mobile.SSRLowPrecisionDepth` | `0` | E448 | Open | Avoids lower-precision depth during reflection tracing. |
| `r.Mobile.StripUBInstancingShadowShaders` | `1` | E449 | Open | Requests removal of unused uniform-buffer instancing shadow variants at cook time. |
| `r.Mobile.TonemapperFilm` | `1` | E450 | Reg | Requests the filmic tone curve on mobile. |
| `r.Mobile.TonemapperUpscale` | `0` | E451 | Open | Leaves upscaling out of the mobile tonemapping pass. |
| `r.Mobile.TreeRimLight` | `1` | E452 | Reg | Allows rim lighting on trees. |
| `r.Mobile.UseScreenPassSSR` | `1` | E453 | Reg | Routes mobile screen-space reflections through a screen pass. |
| `r.Mobile.WaterSSR` | `1` | E454 | Reg | Enables mobile water reflections from visible scene pixels. |
| `r.Mobile.WaterSSRResDiv` | `0.6` | E455 | Open | Requests a size factor for the water reflection buffer. The divisor convention is unverified. |
| `r.Mobile.WaterSSRStep` | `16` | E456, E900 | Pass 2 | Budgets ray steps for mobile water reflections. Pass 2 restores the compiled value of 16. |
| `r.Mobile.WaterTAAWeight` | `0.8` | E457 | Open | Weights temporal filtering of water reflections. |
| `r.Mobile.WaterHighQianXiMaterial` | `True` | E458 | Open | Requests the higher quality QianXi water material where available. |
| `r.MobileHDR` | `1` | E459 | Reg | Enables the mobile high dynamic range rendering pipeline. Display HDR is separate. |
| `r.MobileHDR32bppMode` | `1` | E460 | Open | Selects a 32-bit-per-pixel HDR storage mode for mobile. |
| `r.MobileLightShaft` | `0` | E461 | Name | Disables the separate mobile light-shaft pass. |
| `r.Mobile.DistortionScale` | `2.0` | E462 | Open | Scales mobile refraction distortion. Interpretation depends on the shader. |
| `r.OverrideSmallMipsAllowed` | `-1` | E463 | Name | A negative value generally leaves small mip eligibility to the engine. |
| `r.ParticleLightQuality` | `1` | E464 | Reg | Selects lighting quality for light-emitting particles. |
| `r.ParticleLODBias` | `2` | E465 | Open | Biases particle systems toward cheaper levels where authored. |
| `r.PostProcessAAQuality` | `6` / `4` | E466, S2 | Reg | Chooses the post-process anti-aliasing quality. Tier four supplies an alternate value. |
| `r.PostProcessing.PreferCompute` | `1` | E467 | Reg | Prefers compute shaders for compatible post effects. |
| `r.PostProcessing.PropagateAlpha` | `0` | E468 | Reg | Discards alpha propagation through post processing. |

## Reflections and shader cache

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.ReflectionCapture.EnableDeferredReflectionsAndSkyLighting` | `1` | E469 | Open | Allows deferred reflections and skylighting during reflection captures. |
| `r.ReflectionCapture.EnableLightFunctions` | `1` | E470 | Open | Includes light function patterns in reflection captures. |
| `r.ReflectionCaptureResolution` | `256` | E471 | Name | Sets reflection cubemap face size in texels. Existing cooked captures may be fixed. |
| `r.ReflectionCaptureSupersampleFactor` | `2` | E472 | Open | Scales capture sampling resolution before filtering. |
| `r.ReflectionCaptureUpdateEveryFrame` | `0` | E473 | Name | Avoids refreshing all reflection captures every frame. |
| `r.ReflectionEnvironmentBeginMix` | `0.25` | E474 | Open | Starts the custom blend between reflection sources. |
| `r.ReflectionEnvironmentBeginMixingRoughness` | `0.1` | E475 | Reg | Sets the roughness where reflection and lightmap mixing begins. |
| `r.ReflectionEnvironmentCaptures` | `1` | E476 | Open | Permits local environment capture probes. |
| `r.ReflectionEnvironmentEndMix` | `0.75` | E477 | Open | Sets the upper endpoint for the custom reflection blend. |
| `r.ReflectionEnvironmentEndMixingRoughness` | `0.6` | E478 | Reg | Sets the roughness where lightmap mixing reaches full strength. |
| `r.ReflectionEnvironmentLightmapMix` | `1` | E479 | Open | Requests lightmap influence on reflection probes. |
| `r.ReflectionEnvironmentLightmapMixBasedOnRoughness` | `1` | E480 | Reg | Varies the reflection blend by surface roughness. |
| `r.ReflectionEnvironmentLightmapMixing` | `1` | E481 | Reg | Alternate switch for mixing lightmaps into reflection lighting. |
| `r.ReflectionMethod` | `2` | E482 | Open | Chooses a reflection technique where multiple paths are available. |
| `r.ReflectionQuality` | `3` | E483 | Open | Sets general reflection fidelity. |
| `r.Reflections.Denoiser` | `2` | E484 | Reg | Chooses a denoiser for compatible reflection paths. |
| `r.Reflections.Denoiser.ReconstructionSamples` | `4` | E485 | Reg | Sets how many samples reconstruct noisy reflected light. |
| `r.Reflections.Denoiser.TemporalAccumulation` | `1` | E486 | Open | Reuses previous reflection frames to suppress noise. |
| `r.Refraction.Blur` | `0` | E487 | Open | Turns off blur on refracted scene color. |
| `r.Refraction.Blur.TemporalAA` | `0` | E488 | Open | Disables temporal filtering in the refraction blur stage. |
| `r.Refraction.Quality` | `3` | E489 | Open | Chooses refraction fidelity for transparent materials. |
| `r.RenderTargetPoolMin` | `256` | E490 | Open | Sets the retained render-target pool floor in MB. This is not a hard memory limit. |
| `r.Roughness.ApplyToSSR` | `1` | E491 | Open | Uses material roughness in screen-space reflection shading. |
| `r.Roughness.MinRoughness` | `0.8` | E492 | Open | Sets a custom lower bound on roughness where supported. |
| `r.SceneColorFringeQuality` | `0` | E493 | Reg | Turns off screen-edge chromatic fringing. |
| `r.SeparateTranslucency` | `1` | E494 | Reg | Separates transparency from the main color pass. |
| `r.SeparateTranslucencyScreenPercentage` | `100` | E495 | Name | Requests full-size rendering of the separate transparency buffer. |
| `r.SeparateTranslucencyUpsampleMode` | `1` | E496 | Name | Chooses the reconstruction filter when that buffer is reduced. |
| `r.ShaderDevelopmentMode` | `0` | E497 | Open | Disables shader development diagnostics. |
| `r.ShaderPipelineCache.BackgroundBatchSize` | `2` | E498 | Name | Sets pipeline jobs per background compilation batch. |
| `r.ShaderPipelineCache.BackgroundBatchTime` | `1` | E499 | Open | Sets the background pipeline time target per batch in milliseconds. |
| `r.ShaderPipelineCache.Enabled` | `1` | E500 | Name | Enables cached pipeline state precompilation. |
| `r.ShaderPipelineCache.PrecompileBatchSize` | `2` | E501 | Name | Sets the precompile batch job count. |
| `r.ShaderPipelineCache.PrecompileBatchTime` | `1` | E502 | Open | Sets the precompile batch time target in milliseconds. |
| `r.ShaderPipelineCache.PreOptimizeEnabled` | `1` | E503 | Name | Requests optimization of cached pipelines before first use. |
| `r.ShaderPipelineCache.StartupMode` | `1` | E504 | Open | Selects the initial shader cache batching policy. |
| `r.ShaderPipelines` | `1` | E505 | Name | Enables grouped shader pipeline support. |
| `r.Shaders.FastMath` | `1` | E506 | Reg | Permits less strict floating-point math during shader compilation. |
| `r.Shaders.ForceDXC` | `1` | E507 | Open | Requests DXC when compiling compatible shaders. |
| `r.Shaders.Optimize` | `1` | E508 | Open | Requests shader compiler optimizations. |

## Shadows and mesh detail

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.Shadow.CacheWholeSceneShadows` | `1` | E509 | Reg | Reuses whole-scene shadow maps when possible. |
| `r.Shadow.CachedShadowsCastFromMovablePrimitives` | `1` | E510 | Open | Allows movable primitives to contribute to cached shadows. |
| `r.Shadow.ContactShadows` | `1` | E511 | Open | Secondary contact shadow switch. Its spelling differs from the disabled main switch. |
| `r.Shadow.CSM.MaxCascades` | `2` | E512 | Open | Limits the number of cascaded directional shadow regions. |
| `r.Shadow.CSM.MaxDistance` | `8000` | E513 | Open | Sets the maximum range for cascaded directional shadows. |
| `r.Shadow.CSM.MaxMobileCascades` | `2` / `3` | E514, S14 | Reg | Sets the mobile cascade count. Shadow tier two requests three while Engine.ini requests two. |
| `r.Shadow.CSM.SlopeScaleDepthBias` | `3` | E515 | Open | Offsets shadow depth based on surface slope to reduce self-shadowing artifacts. |
| `r.Shadow.CSM.TransitionScale` | `0.9` | E516 | Open | Scales the blend region between adjacent cascades. |
| `r.Shadow.CSM1Distance` | `2000` | E517 | Reg | Sets the first cascade’s distance boundary. |
| `r.Shadow.CSM1ShadowPCFQuality` | `3` | E518 | Reg | Selects depth comparison filtering for cascade one. |
| `r.Shadow.CSM2Distance` | `6500` | E519 | Reg | Sets the second cascade’s distance boundary. |
| `r.Shadow.CSM2ShadowPCFQuality` | `3` | E520 | Reg | Selects depth comparison filtering for cascade two. |
| `r.Shadow.CSM3Distance` | `15000` | E521 | Reg | Sets the third boundary if that cascade exists. |
| `r.Shadow.CSM3ShadowPCFQuality` | `3` | E522 | Reg | Selects comparison filtering for the third cascade. |
| `r.Shadow.CSM4Distance` | `40000` | E523 | Reg | Sets an optional fourth cascade boundary. |
| `r.Shadow.CSM5Distance` | `250000` | E524 | Reg | Sets an optional fifth cascade boundary. |
| `r.Shadow.CSM6Distance` | `500000` | E525 | Reg | Sets an optional sixth cascade boundary. |
| `r.Shadow.CSMDepthBias` | `5` | E526 | Open | Offsets cascade depth comparisons to reduce shadow acne. |
| `r.Shadow.CSMODistance` | `800` | E527 | Open | The suffix uses the letter O. It may be an unrecognized cascade-zero distance key. |
| `r.Shadow.CSMOShadowPCFQuality` | `3` | E528 | Open | The letter O may prevent this from selecting cascade-zero filtering. |
| `r.Shadow.CSMSplitPenumbraScale` | `0.5` | E529 | Reg | Scales the apparent penumbra at cascade boundaries. |
| `r.Shadow.CSMShadowDistanceFadeoutMultiplier` | `1.0` | E530 | Reg | Scales the distance over which directional shadows disappear. |
| `r.Shadow.CSMShadowPCFQuality` | `2` | E531 | Open | Sets comparison filtering quality shared across cascades. |
| `r.Shadow.DirectLightCacheMaxKeepFrameInterval` | `1` | E532 | Open | Limits how many frames a direct-light shadow cache may be retained. |
| `r.Shadow.EnableMobilePerObjectShadow` | `1` | E533 | Reg | Enables mobile shadows dedicated to particular objects. |
| `r.Shadow.FadeResolution` | `128` | E534 | Reg | Starts fading a shadow as its desired map size approaches this resolution. |
| `r.Shadow.FarShadowDistanceOverride` | `0` | E535, E913 | Reg | Removes the former long-distance override. The renderer may still draw far shadows. |
| `r.Shadow.ForceSerialSingleRenderpass` | `0` | E536 | Open | Allows shadow passes to be scheduled outside a forced serial path. |
| `r.Shadow.ForceUpdateCSMOnce` | `1` | E537 | Reg | Requests a one-time refresh of directional shadow cascades. |
| `r.Shadow.MaxNumFarShadowCascades` | `1` | E538 | Open | Permits one extra cascade for distant objects. |
| `r.Shadow.PerObject` | `1` | E539 | Reg | Allows individual objects to receive dedicated shadow projections. |
| `r.Shadow.PerObjectResolutionMax` | `1024` | E540 | Reg | Caps each per-object shadow map’s requested dimensions. |
| `r.Shadow.PerObjectResolutionMin` | `512` | E541 | Open | Sets the lower requested map size for per-object shadows. |
| `r.Shadow.PerObjectShadowCulling` | `1` | E542 | Open | Culls objects that do not need individual shadow maps. |
| `r.Shadow.PerObjectShadowMapResolution` | `1024` | E543 | Reg | Requests a nominal per-object shadow map size. |
| `r.Shadow.PerObjShadowPCFQuality` | `3` | E544 | Reg | Selects filtering quality for individual object shadows. |
| `r.Shadow.RadiusThreshold` | `0.01` | E545 | Reg | Culls shadow casters smaller than a projected radius. |
| `r.Shadow.RadiusThresholdCSM0` | `0.04` | E546 | Open | Applies the caster-size cutoff to cascade zero. |
| `r.Shadow.RadiusThresholdCSM1` | `0.04` | E547 | Reg | Applies the caster-size cutoff to cascade one. |
| `r.Shadow.RadiusThresholdCSM2` | `0.04` | E548 | Reg | Applies the caster-size cutoff to cascade two. |
| `r.Shadow.RadiusThresholdCSM3` | `0.04` | E549 | Reg | Applies the caster-size cutoff to cascade three. |
| `r.Shadow.RadiusThresholdCSM4` | `0.05` | E550 | Open | Raises the projected-size cutoff for cascade four. |
| `r.Shadow.RadiusThresholdCSM5` | `0.07` | E551 | Reg | Raises the projected-size cutoff further for cascade five. |
| `r.Shadow.RadiusThresholdFar` | `0.08` | E552 | Reg | Rejects smaller casters in far shadow regions. |
| `r.Shadow.SkeletalMeshLODBias` | `0` | E553 | Open | Offsets skeletal geometry detail only when drawing shadows. |
| `r.SkeletalMeshLODBias` | `0` | E554, P11 | Open | Offsets skinned character mesh detail. Zero preserves the normal selection. |
| `r.SkeletalMeshLODDistanceScale` | `0.78` | E555, P14 | Open | Scales transition distances for skinned meshes. A lower multiplier may retain finer meshes longer. |
| `r.SkeletalMeshLODScreenSizeScale` | `0.78` | E556 | Open | Scales projected size thresholds for skeletal detail selection. |
| `r.StaticMeshLODDistanceScale` | `1.0` | E557, E909 | Name | Scales static mesh detail transitions. One restores standard distance-based selection. |
| `r.Shadow.TexelPerPixel` | `1.0` | E558 | Open | Relates shadow texture resolution to projected object size. |
| `r.Shadow.TransitionScale` | `0.9` | E559 | Open | Scales shadow edge transitions. |
| `r.Shadow.UnbuiltPreviewInGame` | `0` | E560 | Reg | Suppresses preview shadows for unbuilt lighting in game. |
| `r.Shadow.UseOctreeForCulling` | `1` | E561 | Open | Uses the scene’s spatial tree to find potential shadow casters. |
| `r.ShadowProjectionScale` | `2.5` | E562 | Open | Scales projected shadows in the custom path. Units are unconfirmed. |
| `r.ShadowQuality` | `3` | E563, S13 | Reg | Sets the overall shadow rendering quality. |

## Skinning, sky and atmosphere

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.SkinCache.DefaultBehavior` | `1` | E564 | Reg | Chooses default eligibility for caching skinned geometry. |
| `r.SkinCache.SceneMemoryLimitInMB` | `512` | E565 | Reg | Sets a per-scene skinning cache budget in MB. It need not all be allocated. |
| `r.SkinMeshSupportsRenderStatic` | `1` | E566 | Open | Suggests support for treating skinned meshes as static draws under some conditions. |
| `r.SkyAtmosphere` | `1` | E567 | Open | Enables the atmospheric sky model. |
| `r.SkyAtmosphere.AerialPerspective.DepthTest` | `1` | E568 | Reg | Tests depth before applying aerial scattering to distant surfaces. |
| `r.SkyAtmosphere.AerialPerspectiveLUT.Depth` | `90` | E569 | Open | Sets the distance span covered by the aerial perspective table. |
| `r.SkyAtmosphere.AerialPerspectiveLUT.DepthResolution` | `16` | E570 | Reg | Chooses the number of depth slices in that table. |
| `r.SkyAtmosphere.AerialPerspectiveLUT.FastApplyOnOpaque` | `1` | E571 | Open | Uses precomputed aerial scattering for opaque pixels. |
| `r.SkyAtmosphere.AerialPerspectiveLUT.SampleCountMaxPerSlice` | `4` | E572 | Reg | Caps integration samples per depth slice. |
| `r.SkyAtmosphere.AerialPerspectiveLUT.Width` | `48` | E573 | Reg | Sets the horizontal resolution of aerial perspective lookup data. |
| `r.SkyAtmosphereASyncCompute` | `1` | E574 | Open | Requests compute overlap for atmospheric rendering. |
| `r.SkyAtmosphere.DistanceToSampleCountMax` | `32` | E575 | Reg | Sets the distance at which atmosphere tracing reaches its maximum sample count. |
| `r.SkyAtmosphere.DistantSkyLightLUT` | `1` | E576 | Open | Builds a lookup for indirect light from the distant sky. |
| `r.SkyAtmosphere.DistantSkyLightLUT.Altitude` | `9` | E577 | Reg | Chooses the altitude sampled for distant skylight. |
| `r.SkyAtmosphere.EditorNotifications` | `0` | E578 | Open | Suppresses atmosphere warnings in the editor. |
| `r.SkyAtmosphere.FastSkyLUT` | `1` | E579 | Open | Uses a lower-cost sky lookup instead of per-pixel integration. |
| `r.SkyAtmosphere.FastSkyLUT.DistanceToSampleCountMax` | `20` | E580 | Reg | Sets where the fast sky path reaches its sample ceiling. |
| `r.SkyAtmosphere.FastSkyLUT.Height` | `48` | E581 | Reg | Sets the number of rows in the fast sky table. |
| `r.SkyAtmosphere.FastSkyLUT.SampleCountMax` | `8` | E582 | Reg | Caps sky integration samples on the fast path. |
| `r.SkyAtmosphere.FastSkyLUT.SampleCountMin` | `2` | E583 | Reg | Sets its minimum sampling count. |
| `r.SkyAtmosphere.FastSkyLUT.Width` | `48` | E584 | Reg | Sets the number of columns in the fast sky table. |
| `r.SkyAtmosphere.LUT32` | `1` | E585 | Reg | Requests higher precision atmospheric lookup data. |
| `r.SkyAtmosphere.MultiScatteringLUT.Height` | `32` | E586 | Reg | Sets rows in the multiple-scattering lookup. |
| `r.SkyAtmosphere.MultiScatteringLUT.HighQuality` | `1` | E587 | Reg | Requests higher quality multiple-scattering evaluation. |
| `r.SkyAtmosphere.MultiScatteringLUT.SampleCount` | `4` | E588 | Open | Sets sample count for estimating repeated atmospheric scattering. |
| `r.SkyAtmosphere.MultiScatteringLUT.Width` | `32` | E589 | Reg | Sets columns in the multiple-scattering lookup. |
| `r.SkyAtmosphere.SampleCountMax` | `16` | E590 | Reg | Caps samples for atmospheric ray integration. |
| `r.SkyAtmosphere.SampleCountMin` | `2` | E591 | Reg | Sets the lower bound on atmospheric integration samples. |
| `r.SkyAtmosphere.SampleLightShadowmap` | `1` | E592 | Reg | Samples light shadows while computing atmospheric scattering. |
| `r.SkyAtmosphere.TransmittanceLUT` | `1` | E593 | Open | Precomputes how much light crosses the atmosphere. |
| `r.SkyAtmosphere.TransmittanceLUT.Height` | `48` | E594 | Reg | Sets the transmittance table height. |
| `r.SkyAtmosphere.TransmittanceLUT.SampleCount` | `4` | E595 | Open | Controls integration samples for atmospheric light loss. |
| `r.SkyAtmosphere.TransmittanceLUT.UseSmallFormat` | `1` | E596 | Reg | Requests a compact data format for the transmittance table. |
| `r.SkyAtmosphere.TransmittanceLUT.Width` | `48` | E597 | Reg | Sets the transmittance table width. |
| `r.SkyBlending.AllowSettingLerpPerFrame` | `1` | E598 | Reg | Interpolates changing sky parameters each frame. |
| `r.SkyBlending.Skip` | `0` | E599 | Open | Allows the sky blending stage to run. |
| `r.SkyLight.CubemapMaxResolution` | `512` | E600 | Open | Caps the face resolution of captured sky lighting. |
| `r.SkyLight.RealTimeReflectionCapture` | `0` | E601 | Name | Disables continuous real-time sky reflection capture. |
| `r.SkyLight.RealTimeReflectionCapture.DepthBuffer` | `1` | E602 | Open | Uses depth when capturing real-time sky reflections if enabled. |
| `r.SkyLight.RealTimeReflectionCapture.ShadowFromOpaque` | `1` | E603 | Open | Includes opaque-object shadows in real-time sky captures. |
| `r.SkyLight.RealTimeReflectionCapture.TimeSlice` | `1` | E604 | Reg | Spreads real-time sky capture work across frames. |
| `r.SkyLight.RealTimeReflectionCapture.TimeSlice.SkyCloudCubeFacePerFrame` | `6` | E605 | Open | Sets the sky and cloud cube face update count for each slice. |
| `r.SkyLightingQuality` | `1` | E606 | Reg | Controls the overall skylighting quality. |
| `r.SkylightCapture.LODDistanceScale` | `1` | E607 | Open | Scales geometry detail distances for sky capture views. |
| `r.SkylightIntensityMultiplier` | `1` / `1.0` | E608, E609 | Name | Scales sky brightness. Both saved forms request the same multiplier. |
| `r.SkylightUpdateEveryFrame` | `0` | E610 | Name | Avoids forcing the skylight to update on every frame. |
| `r.SkySpecularOcclusionStrength` | `1` | E611 | Name | Controls attenuation of reflected skylight in occluded areas. |

## Screen space and temporal filtering

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.SSFS` | `1` | E612 | Open | Enables the game’s SSFS path. The meaning of the acronym is uncertain. |
| `r.SSFS.FullPrecision` | `1` | E613 | Name | Requests full-precision calculations for SSFS. |
| `r.SSFS.HighQuality` | `1` | E614 | Name | Selects the high quality SSFS variant. |
| `r.SSFS.SkyAtmosphere` | `1` | E615 | Open | Includes the atmosphere contribution in SSFS. |
| `r.SSFS.SkyAtmosphereIntensity` | `3.0` | E616 | Name | Multiplies atmospheric influence on SSFS. |
| `r.SSFS.VolumetricCloud` | `0` | E617 | Open | Excludes volumetric clouds from SSFS. |
| `r.SSFS.VolumetricCloudIntensity` | `3.0` | E618 | Open | Sets the cloud multiplier if that SSFS contribution is enabled. |
| `r.SSGI.Enable` | `0` | E619 | Reg | Disables screen-space global illumination. |
| `r.SSGI.Quality` | `1` | E620 | Reg | Selects its quality tier if later enabled. |
| `r.SSGI.TemporalAccumulation` | `1` | E621 | Open | Allows temporal smoothing for screen-space indirect lighting. |
| `r.SSR.FullResolution` | `1` | E622 | Open | Requests full resolution for screen-space reflection tracing. |
| `r.SSR.HalfResSceneColor` | `1` | E623 | Reg | Allows a half-size color source for reflections, independent of tracing resolution. |
| `r.SSR.MaxRoughness` | `1.0` | E624 | Reg | Maximum roughness eligible for screen-space reflections. |
| `r.SSR.Quality` | `1` | E625 | Reg | Selects screen-space reflection fidelity and tracing cost. |
| `r.SSR.Scale` | `1` | E626 | Open | Scales screen-space reflections. One requests the nominal scale. |
| `r.SSR.Stencil` | `1` | E627 | Reg | Uses a stencil mask to skip pixels that need no reflection. |
| `r.SSR.Temporal` | `1` | E628 | Reg | Accumulates reflected light across frames. |
| `r.SSR.TemporalSamples` | `16` | E629 | Open | Sets temporal sample count for smoothing reflections. |
| `r.SSR.TemporalSmooth` | `1` | E630 | Open | Smooths reflections over time, potentially leaving trails. |
| `r.SSR.Thickness` | `0.8` | E631 | Open | Sets the depth tolerance used to accept a reflection hit. |
| `r.SSR.TiledComposite` | `1` | E632 | Open | Composites reflections in screen tiles. |
| `r.SSR.TiledComposite.OverrideMaxRoughness` | `-1` | E633 | Open | Leaves the per-tile roughness override unset in typical implementations. |
| `r.SSR.TiledComposite.Visualize` | `False` | E634 | Open | Disables the tile debugging overlay. |
| `r.SSS.Burley.Quality` | `2` | E635 | Reg | Chooses quality for Burley subsurface light diffusion. |
| `r.SSS.Filter` | `1` | E636 | Reg | Selects the subsurface reconstruction filter. |
| `r.SSS.HalfRes` | `0` | E637 | Reg | Keeps subsurface scattering at full size when supported. |
| `r.SSS.Quality` | `1` | E638 | Reg | Sets the global subsurface quality tier. |
| `r.SSS.SampleSet` | `2` | E639 | Open | Chooses the set of samples used by subsurface diffusion. |
| `r.SSS.Scale` | `1.0` | E640 | Reg | Scales how far light diffuses beneath a surface. |
| `r.StaticMesh.VertexCompressEnabled` | `1` | E641 | Name | Requests compressed static mesh vertices to reduce bandwidth and storage. |
| `r.SupportSkyAtmosphere` | `1` | E642 | Open | Includes shader support for the atmospheric sky. |
| `r.SupportSkyAtmosphereAffectsHeightFog` | `1` | E643 | Reg | Allows sky scattering to affect height fog. |
| `r.TemporalAA.Algorithm` | `1` | E644 | Reg | Selects the temporal anti-aliasing implementation. Version-dependent. |
| `r.TemporalAA.CatmullRom` | `1` | E645 | Open | Uses Catmull–Rom reconstruction for sharper temporal history. |
| `r.TemporalAA.FilterSize` | `1.0` | E646 | Open | Sets the footprint of the temporal reconstruction filter. |
| `r.TemporalAA.MobileFrameWeight` | `0.15` | E647, P12 | Open | Weights the current mobile frame relative to previous samples. |
| `r.TemporalAA.MobileStaticFrameWeight` | `0.10` | E648 | Open | Weights current pixels in stationary mobile regions. |
| `r.TemporalAA.Quality` | `2` | E649 | Open | Selects temporal reconstruction quality. |
| `r.TemporalAA.Upscaler` | `0` | E650 | Reg | Selects a temporal upscale path if supported. |
| `r.TemporalAA.Upsampling` | `0` | E651 | Open | Leaves temporal resolution reconstruction disabled. |
| `r.TemporalAACurrentFrameWeight` | `0.15` | E652, P13 | Open | Sets the overall current-frame contribution. More history may reduce shimmer but increase trails. |
| `r.TemporalAASamples` | `8` | E653 | Name | Sets the subpixel jitter sequence length. |

## Translucency and upscaling

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.TessellationAdaptivePixelsPerTriangle` | `256.0` | E654 | Open | Sets the target triangle coverage for adaptive tessellation where supported. |
| `r.TranslucencyLightingVolume` | `1` | E655 | Open | Enables a 3D lighting grid for transparent materials. |
| `r.TranslucencyLightingVolumeDim` | `16` | E656, E916 | Reg | Uses 16 cells per volume axis. Pass 1 reduced it from 32. |
| `r.TranslucencyLightingVolumeInnerDistance` | `800` | E657 | Open | Sets the distance covered by the inner translucent lighting volume. |
| `r.TranslucencyLightingVolumeOuterDistance` | `2000` | E658 | Open | Sets the outer lighting volume’s extent. |
| `r.TranslucencyRefraction` | `1` | E659 | Open | Permits displacement of the background through transparent materials. |
| `r.TranslucencyVolumeBlur` | `0` | E660 | Reg | Skips blur of the translucency lighting volume. |
| `r.TranslucentVolumeMinFOV` | `50` | E661 | Reg | Sets a minimum field of view for the lighting volume. |
| `r.TSR.AsyncCompute` | `0` | E662 | Open | Disables asynchronous compute for temporal super resolution. |
| `r.TSR.History.R11G11B10` | `0` | E663 | Open | Avoids the packed R11G11B10 history format. |
| `r.TSR.History.SampleCount` | `4` | E664 | Open | Sets the temporal history sample budget for TSR. |
| `r.TSR.History.ScreenPercentage` | `50` | E665 | Open | Requests reduced history resolution if supported. Some versions clamp this range. |
| `r.TSR.History.UpdateQuality` | `1` | E666 | Open | Selects the quality of TSR history updates. |
| `r.TSR.RejectionAntiAliasingQuality` | `1` | E667 | Open | Selects edge smoothing for samples rejected from history. |
| `r.TSR.Resurrection` | `0` | E668 | Open | Disables reusing older history from previously occluded surfaces. |
| `r.TSR.ShadingRejection.Flickering` | `1` | E669 | Open | Enables detection of flickering pixels during history rejection. |
| `r.TSR.ShadingRejection.Flickering.Period` | `0` | E670 | Open | Sets the expected flicker period. Zero has build-specific behavior. |
| `r.TSR.ShadingRejection.SampleCount` | `1` | E671 | Open | Sets the number of samples used to test history consistency. |
| `r.TSR.Velocity.WeightClampingSampleCount` | `2` | E672 | Open | Controls how strongly motion limits temporal history weight. |
| `r.Upscale.Quality` | `3` | E673 | Reg | Selects the spatial image enlargement filter. |
| `r.Upscale.Softness` | `0` | E674 | Reg | Controls softening applied during spatial enlargement. |

## Cloud rendering

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.VolumetricCloud` | `0` | E675 | Reg | Turns off standard volumetric clouds. Cloud tuning below depends on this path running. |
| `r.VolumetricCloud.DensityFactor` | `12.0` | E676 | Open | Adjusts the density of the cloud medium. |
| `r.VolumetricCloud.DisableCompute` | `0` | E677 | Open | Allows compute shaders for cloud evaluation. |
| `r.VolumetricCloud.DistanceToSampleMaxCount` | `9` | E678 | Open | Controls the distance at which cloud tracing reaches its sample limit. |
| `r.VolumetricCloud.EmptySpaceSkipping` | `1` | E679 | Open | Skips cloud volumes identified as empty. |
| `r.VolumetricCloud.EmptySpaceSkipping.SampleCorners` | `1` | E680 | Open | Includes corner samples when checking empty regions. |
| `r.VolumetricCloud.EmptySpaceSkipping.StartTracingSliceBias` | `0` | E681 | Open | Offsets the first depth slice checked during cloud tracing. |
| `r.VolumetricCloud.EmptySpaceSkipping.VolumeDepth` | `40` | E682 | Open | Selects the depth resolution of the empty-space grid. |
| `r.VolumetricCloud.EnableAerialPerspectiveSampling` | `1` | E683 | Open | Includes atmospheric perspective along cloud rays. |
| `r.VolumetricCloud.EnableAtmosphericLightsSampling` | `1` | E684 | Open | Samples directional atmospheric lights while shading clouds. |
| `r.VolumetricCloud.EnableDistantSkyLightSampling` | `1` | E685 | Open | Adds the distant sky contribution to clouds. |
| `r.VolumetricCloud.EnableLocalLightsSampling` | `1` | E686 | Open | Includes nearby lights in cloud rendering. |
| `r.VolumetricCloud.ExtinctionScale` | `9.0` | E687 | Open | Scales light absorption and out-scattering by clouds. |
| `r.VolumetricCloud.HighQualityAerialPerspective` | `1` | E688 | Reg | Enables the more expensive aerial perspective integration. |
| `r.VolumetricCloud.LayerHeight` | `7.0` | E689 | Open | Sets the vertical cloud layer position or extent. The units are unconfirmed. |
| `r.VolumetricCloud.LocalLights.ShadowSampleCount` | `2` | E690 | Open | Sets samples for local-light shadows in clouds. |
| `r.VolumetricCloud.ReflectionRaySampleMaxCount` | `4` | E691 | Open | Caps ray samples when clouds appear in reflections. |
| `r.VolumetricCloud.SampleMinCount` | `2` | E692 | Open | Sets the minimum number of cloud ray samples. |
| `r.VolumetricCloud.Shadow.ReflectionRaySampleMaxCount` | `6` | E693 | Open | Caps shadow samples for clouds seen in reflections. |
| `r.VolumetricCloud.Shadow.SampleAtmosphericLightShadowMap` | `1` | E694 | Reg | Checks the atmospheric light shadow map while tracing clouds. |
| `r.VolumetricCloud.Shadow.ViewRaySampleMaxCount` | `4` | E695 | Open | Caps cloud shadow tracing samples in the main view. |
| `r.VolumetricCloud.ShadowMap` | `1` | E696 | Reg | Enables a shadow map cast by volumetric clouds. |
| `r.VolumetricCloud.ShadowMap.DensityMultiplier` | `4` | E697 | Open | Scales cloud density in the shadow map. |
| `r.VolumetricCloud.ShadowMap.MaxResolution` | `512` | E698 | Reg | Caps the cloud shadow map dimensions. |
| `r.VolumetricCloud.ShadowMap.MaxSamples` | `4` | E699 | Open | Limits the cloud shadow map sampling budget. |
| `r.VolumetricCloud.ShadowMap.RaySampleHorizonMultiplier` | `1.0` | E700 | Reg | Adjusts sampling near the horizon where cloud rays travel farther. |
| `r.VolumetricCloud.ShadowMap.RaySampleMaxCount` | `4` | E701 | Open | Caps samples along each ray while building cloud shadows. |
| `r.VolumetricCloud.ShadowMap.SnapLength` | `10.0` | E702 | Reg | Quantizes cloud shadow movement to help keep the projection stable. |
| `r.VolumetricCloud.ShadowMap.SpatialFiltering` | `1` | E703 | Reg | Smooths neighboring cloud shadow texels. |
| `r.VolumetricCloud.ShadowMap.TemporalFiltering.LightRotationCutHistory` | `10` | E704 | Reg | Discards temporal shadow history when light rotation exceeds a threshold. |
| `r.VolumetricCloud.ShadowMap.TemporalFiltering.NewFrameWeight` | `1` | E705 | Open | Sets how much the newest cloud shadow sample replaces history. |
| `r.VolumetricCloud.SkyAO` | `1` | E706 | Open | Enables cloud occlusion of sky lighting. |
| `r.VolumetricCloud.SkyAO.Filtering` | `1` | E707 | Reg | Filters the cloud skylight occlusion result. |
| `r.VolumetricCloud.SkyAO.MaxResolution` | `1024` | E708 | Reg | Caps resolution of the cloud skylight occlusion map. |
| `r.VolumetricCloud.SkyAO.SnapLength` | `10` | E709 | Reg | Quantizes the movement of the sky occlusion map. |
| `r.VolumetricCloud.SkyAO.TraceSampleCount` | `10` | E710 | Open | Controls the ray samples used to estimate sky occlusion. |
| `r.VolumetricCloud.SoftBlendingDistanceOnTranslucent` | `0.5` | E711 | Open | Sets the transition distance where clouds intersect transparent surfaces. |
| `r.VolumetricCloud.StepSizeOnZeroConservativeDensity` | `2` | E712 | Open | Advances farther when a conservative cloud density test finds no medium. |
| `r.VolumetricCloud.ViewRaySampleMaxCount` | `4` | E713 | Open | Caps samples along main camera rays through clouds. |

## Variable shading, virtual textures and water

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.VRS.BasePass` | `2` | E714 | Open | Chooses the variable shading rate policy during the base pass. |
| `r.VRS.ContrastAdaptiveShading` | `1` | E715 | Reg | Uses local contrast to choose where lower shading rates may be less visible. |
| `r.VRS.Translucency` | `1` | E716 | Reg | Allows variable-rate shading for transparency. |
| `r.VT.AnisotropicFiltering` | `1` | E717 | Open | Allows angle-aware filtering of virtual textures. |
| `r.VT.PoolSizeScale` | `1.0` | E718 | Open | Scales physical virtual-texture cache budgets. One retains the base size. |
| `r.VT.PoolSizeScale.Group0` | `1.0` | E719 | Open | Keeps virtual texture pool group zero at its nominal budget. |
| `r.VT.PoolSizeScale.Group1` | `1.0` | E720 | Reg | Keeps virtual texture pool group one at its nominal budget. |
| `r.VT.PoolSizeScale.Group2` | `1.0` | E721 | Reg | Keeps virtual texture pool group two at its nominal budget. |
| `r.VTMaxAnisotropy` | `16` | E722 | Open | Caps virtual texture anisotropy where supported. Verify this exact spelling. |
| `r.Water.Caustics.Enable` | `0` | E723 | Open | Disables projected patterns of refracted underwater light. |
| `r.Water.Caustics.Intensity` | `2.4` | E724 | Open | Sets caustic brightness if caustics are enabled. |
| `r.Water.Caustics.Quality` | `1` | E725 | Open | Sets caustic rendering fidelity if enabled. |
| `r.Water.Detail` | `3` | E726 | Open | Selects a detail tier for the water surface. |
| `r.Water.EnableSSR` | `1` | E727 | Open | Requests water reflections based on visible screen content. |
| `r.Water.EnableWaveSimulation` | `1` | E728 | Open | Allows computed wave motion on water surfaces. |
| `r.Water.Foam.Density` | `1` | E729 | Open | Controls the amount of foam generated by the water system. |
| `r.Water.LOD` | `1` | E730 | Open | Chooses a water geometry detail level. |
| `r.Water.LODDistanceScale` | `10.0` | E731 | Open | Scales distance for water detail transitions. This high multiplier may be expensive. |
| `r.Water.ParallelUpdate` | `1` | E732 | Open | Allows water simulation updates on multiple workers. |
| `r.Water.Quality` | `2` | E733 | Open | Sets the overall water quality tier. |
| `r.Water.Reflections` | `1` | E734 | Open | Enables reflected imagery on the water surface. |
| `r.Water.Reflections.Quality` | `1` | E735 | Open | Selects a water-specific reflection tier. |
| `r.Water.Refraction.Enable` | `1` | E736 | Open | Allows the water surface to distort views of submerged objects. |
| `r.Water.Refraction.Quality` | `3` | E737 | Open | Sets fidelity for refraction through water. |
| `r.Water.SingleLayer.Enable` | `1` | E738 | Open | Enables the single-layer water shading path. |
| `r.Water.SpecularGlossiness` | `1.8` | E739 | Open | Adjusts how tight water highlights appear. |
| `r.Water.SSR.Distance` | `10.0` | E740 | Open | Sets the extent of water reflection searches. Units are unconfirmed. |
| `r.Water.SSR.Enable` | `1` | E741 | Open | Alternate switch requesting water screen-space reflections. |
| `r.Water.Surface.Foam.Density` | `1` | E742 | Open | Sets foam coverage in the surface shading path. |
| `r.Water.Surface.NormalStrength` | `2.0` | E743 | Open | Scales surface normal perturbations from waves and ripples. |
| `r.Water.Surface.Ripple.Speed` | `1.5` | E744 | Open | Scales how quickly small ripples propagate. |

## Streaming and loading

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.AssetStreaming.MaxActiveAsyncReads` | `6` | E747 | Open | Limits simultaneous asynchronous asset reads. |
| `r.AssetStreaming.MaxParallelWorkers` | `4` | E748 | Open | Caps workers assigned to concurrent asset streaming. |
| `r.Streaming.AllowParallelStreamingRenderAssets` | `1` | E749 | Open | Permits concurrent updates of streamable render assets. |
| `r.Streaming.AmortizeCPUToGPUCopy` | `1` | E750, P15 | Name | Spreads texture transfers over multiple frames to reduce upload spikes. |
| `r.Streaming.Anisotropy` | `16` | E751 | Open | Requests angle-dependent filtering of streamed assets. Backend support varies. |
| `r.Streaming.MipBias` | `-0.7` | E752 | Open | Negative bias requests finer streamed texture levels where supported. Can increase residency. |
| `r.Streaming.AsyncLoadingThreadCount` | `3` | E753 | Open | Requests a worker count for asynchronous streaming. |
| `r.Streaming.DefragDynamicBounds` | `1` | E754 | Reg | Compacts streaming bounds records for moving objects. |
| `r.Streaming.FullyLoadMeshes` | `0` | E755 | Open | Allows the engine to stream mesh levels on demand. |
| `r.Streaming.FullyLoadUsedTextures` | `0` | E756 | Reg | Avoids pinning every used texture at full detail. |
| `r.Streaming.GroupBoost.HugeMonsterTextureFactor` | `0.01` | E757 | Open | Adjusts texture priority for the largest enemy class. Its scale is undocumented. |
| `r.Streaming.GroupBoost.LargeMonsterTextureFactor` | `0.01` | E758 | Open | Adjusts streaming priority for large enemy textures. |
| `r.Streaming.GroupBoost.MediumMonsterTextureFactor` | `0.01` | E759 | Open | Adjusts streaming priority for medium enemy textures. |
| `r.Streaming.HiddenPrimitiveScale` | `0.35` | E760 | Open | Reduces the requested size of textures on occluded objects. |
| `r.Streaming.HLODStrategy` | `0` | E761 | Reg | Allows all hierarchical proxy texture mip levels to stream normally. |
| `r.Streaming.KuroMinFOVFactorForStreaming` | `1.0` | E762 | Open | Limits how far camera field of view changes can reduce streaming demand. |
| `r.Streaming.MaxEffectiveScreenSize` | `0` | E763 | Reg | Leaves the screen-size cap unset in the standard streamer. |
| `r.Streaming.MaxHiddenPrimitiveViewBoost` | `0.65` | E764 | Open | Limits extra texture priority for hidden objects. |
| `r.Streaming.MaxNumWorkerThreads` | `3` | E765 | Open | Caps the streaming worker thread count. |
| `r.Streaming.MeshMaxKeepMips` | `8` | E766 | Open | Requests a limit on retained streamed mesh levels. Name unconfirmed. |
| `r.Streaming.TextureMaxKeepMips` | `8` | E767 | Open | Requests a limit on texture mip levels kept available. |
| `r.Streaming.NumStaticComponentsProcessedPerFrame` | `3` | E768 | Reg | Sets static components processed per frame during incremental level preparation. |
| `r.Streaming.ParallelRenderAssetsNumWorkgroups` | `4` | E769 | Open | Sets the number of parallel asset update groups. |
| `r.Streaming.PerTextureBiasViewBoostThreshold` | `3.0` | E770 | Reg | Sets a view-priority threshold for per-texture detail bias. |
| `r.Streaming.PrioritizeMeshLODRetention` | `0` | E771, E917 | Reg | Removes extra retention priority from mesh detail levels under pressure. |
| `r.Streaming.QualityExtraLODBiasSetting` | `-1` | E772 | Reg | Adds a quality-dependent bias to the requested level of detail. |
| `r.Streaming.UseAsyncRequestsForDDC` | `1` | E773 | Open | Allows asynchronous requests to the derived data cache where one is present. |
| `r.Streaming.UseBackgroundThreadPool` | `1` | E774 | Name | Uses background workers for streaming calculations. |
| `r.Streaming.UseNewMetrics` | `1` | E775 | Reg | Requests newer streaming size estimation rules. |
| `r.Texture.KuroMobileWeightmapMip` | `1` | E776 | Reg | Selects a terrain layer weightmap mip for mobile. |
| `r.TextureStreaming` | `1` | E777 | Open | Permits on-demand loading of texture detail levels. |
| `s.AsyncLoadingThreadEnabled` | `1` | E778 | Name | Requests the engine’s asynchronous package loading thread. |
| `s.AsyncLoadingTimeLimit` | `1.2` | E779 | Name | Budgets time per frame for asynchronous loading work in milliseconds. |
| `s.LevelStreamingActorsUpdateTimeLimit` | `1.0` | E780 | Name | Budgets per-frame time to update newly streamed actors in milliseconds. |
| `s.loDispatcherBufferMemorySizeMB` | `256` | E781 | Open | Likely intended as an I/O buffer budget. The lowercase L spelling differs from s.IoDispatcherBufferMemoryMB. |
| `s.loDispatcherCacheSizeMB` | `384` | E782 | Open | Likely intended as an I/O cache budget. The client contains s.IoDispatcherCacheSizeMB with an uppercase I. |
| `s.MaxReadyRequestsToStallMB` | `64` | E783 | Name | Suggests a size threshold for stalling ready I/O requests. |
| `s.NumLoadingThread` | `3` | E784 | Open | Requests multiple loading threads. The spelling and effect are unverified. |
| `s.PriorityLevelStreamingActorsUpdateExtraTime` | `2.0` | E785 | Open | Grants high priority level streaming extra actor processing time. |
| `s.UseBackgroundLevelStreaming` | `1` | E786 | Open | Allows levels to load in the background. |

## Animation and particles

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `AllowAsyncRenderThreadUpdatesDuringGameThreadUpdates` | `1` | E789 | Open | Requests render updates during game-thread work. Its section may prevent application. |
| `a.EnableShearAnim` | `1` | E790 | Name | Enables the custom shear animation path where supported. |
| `a.ForceEnableShearAnim` | `1` | E791 | Name | Requests shear animation even when automatic selection would skip it. |
| `a.ForceParallelAnimUpdate` | `0` | E792 | Name | Leaves the engine free to choose whether animation updates run in parallel. |
| `a.ParallelAnimInterpolation` | `1` | E793 | Open | Permits interpolating animation poses on worker threads. |
| `a.ParallelAnimUpdate` | `1` | E794 | Name | Permits concurrent animation state updates. |
| `a.ParallelBlendPhysics` | `1` | E795 | Name | Allows physics and animation poses to be blended concurrently. |
| `a.URO.DisableInterpolation` | `0` | E796 | Open | Allows interpolation between skipped animation updates. |
| `a.URO.Enable` | `1` | E797 | Name | Enables animation update rate optimization. |
| `a.URO.ForceAnimRate` | `2` | E798 | Name | Requests an animation update interval of two frames for eligible meshes. |
| `a.URO.ForceInterpolation` | `1` | E799 | Open | Requests pose interpolation when animation updates are skipped. |
| `Async.ParallelFor.YieldingTimeout` | `300000` | E800 | Open | Sets how long parallel workers wait before yielding. Units are unverified. |
| `bAllowAsynchronousShaderCompiling` | `True` | E801 | Open | Allows shader compilation to continue in the background. |
| `bAllowCompilingThroughWorkers` | `True` | E802 | Open | Permits shader compilation via worker processes where available. |
| `bEnableAnimUpdateRateOptimizations` | `True` | E803 | Open | Allows animation rate reduction on eligible components. |
| `bEnableUpdateRateOptimizations` | `True` | E804 | Open | Allows reduced update rates for participating systems. |
| `bOptimizeBoneTransforms` | `True` | E805 | Open | Requests less redundant skeletal transform work. |
| `dp.Override` | `Android_Mali_G61x` | E806 | Open | Requests the Mali G61x profile. This must agree with both startup files. |
| `FX.AllowGPUParticles` | `False` / `0` | E807, E808 | Reg | Both saved forms turn off the GPU particle option. Other effects may still use compute. |
| `fx.AllowAsyncTick` | `1` | E809 | Reg | Allows particle simulation work to run asynchronously. |
| `fx.AllowCulling` | `1` | E810 | Open | Allows offscreen or low-priority effects to be culled. |
| `fx.AllowGPUSorting` | `1` | E811 | Reg | Permits particle depth sorting on the GPU. |
| `fx.BatchAsync` | `1` | E812 | Name | Groups asynchronous effects work into batches. |
| `fx.BatchAsyncBatchSize` | `32` | E813 | Name | Sets the amount of effects work per asynchronous batch. |
| `fx.EarlyScheduleAsync` | `1` | E814 | Name | Allows asynchronous effects tasks to be queued earlier. |
| `fx.FixNiagaraDDCNotchange` | `1` | E815 | Open | Suggests a workaround for stale Niagara derived data. Runtime effect is uncertain. |
| `fx.ForceExecVMPath` | `0` | E816 | Name | Leaves the effect execution path to the engine. |
| `fx.KuroUseGPUParticle` | `0` | E817 | Open | Disables a Kuro GPU particle switch. The singular spelling differs from some presets. |
| `r.EnableWeatherController` | `0` | E818 | Open | Requests disabling the rendering-side weather controller. |
| `Kuro.EnableWeatherController` | `0` | E819 | Open | Requests disabling a Kuro weather controller. This may affect weather transitions. |
| `fx.Niagara.AllowAsyncWork` | `1` | E820 | Open | Allows the Niagara particle system to schedule background work. |
| `fx.Niagara.AllowDeferredReset` | `1` | E821 | Name | Defers Niagara resets to reduce immediate synchronization. |
| `fx.Niagara.AllowPrimedPools` | `1` | E822 | Open | Allows prewarmed effect component pools. |
| `fx.Niagara.AllowVisibilityCullingForDynamicBounds` | `1` | E823 | Name | Permits visibility rejection of dynamically bounded effects. |
| `fx.Niagara.ForceAutoPooling` | `1` | E824 | Open | Requests automatic reuse of Niagara components. |
| `fx.Niagara.QualityLevel` | `1` | E825 | Name | Selects Niagara’s effect complexity tier. |
| `fx.Niagara.RenderTarget.ResolutionMultiplier` | `1.0` | E826 | Open | Scales Niagara render target dimensions. One preserves the authored size. |
| `fx.Niagara.Solo.TickEarly` | `1` | E827 | Reg | Schedules standalone particle systems earlier in the frame. |
| `fx.NiagaraAllowComputeShaders` | `True` | E828 | Open | Allows Niagara compute shader execution. This does not enable all GPU emitters. |
| `fx.NiagaraAllowRuntimeScalabilityChanges` | `1` | E829 | Open | Permits effects to respond to live quality changes. |
| `fx.NiagaraScript.StripByteCodeOnLoad` | `1` | E830 | Open | Requests removal of unnecessary script bytecode when loading Niagara content. |
| `Kuro.Niagara.SystemSimulation.SpawnAlignment` | `2` | E831 | Open | Appears to control alignment of Niagara spawns. The numeric modes are unverified. |
| `Kuro.Niagara.SystemSimulation.TickDeltaTime` | `0.0083` | E832 | Open | Requests a particle simulation timestep near 1/120 second. This is not a display FPS setting. |
| `Niagara.GPUSorting.UseMaxPrecision` | `0` | E833, E911 | Reg | Allows lower precision particle sorting to reduce work. |

## Physics, HDR and visibility

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `p.AllowParallelPhysics` | `1` | E834 | Open | Permits physics tasks to run concurrently. |
| `p.ClothPhysics` | `1` | E835 | Open | Enables cloth physics where the outfit and platform support it. |
| `p.ClothPhysicsParallel` | `1` | E836 | Open | Allows concurrent simulation of cloth. |
| `r.Android.OverrideExternalTextureSupport` | `0` | E837 | Reg | Selects the external texture support override. Driver handling may differ. |
| `r.Android.UseExternalTextureOptimize` | `1` | E838 | Open | Requests optimized Android external texture handling. |
| `r.DiscardUnusedQuality` | `1` | E839 | Name | Discards resources associated with unused quality levels where supported. |
| `r.DiscardUnusedSceneatRuntime` | `1` | E840 | Open | Suggests discarding unused scene data. The exact spelling is unconfirmed. |
| `r.DontLimitOnBattery` | `1` | E841 | Open | Requests no engine-side battery frame cap. System power limits remain in control. |
| `r.FEstimation.WorkingDeltaSec` | `0.0` | E842 | Name | Sets the timing estimator’s working delta. Zero behavior is unverified. |
| `r.GPUCrashDebugging` | `0` | E843 | Reg | Leaves GPU crash instrumentation disabled. |
| `r.GPUScene.ParallelUpdate` | `1` | E844 | Name | Permits parallel updates to the GPU’s scene data. |
| `r.GPUSkin.UnlimitedBoneInfluences` | `False` | E845 | Reg | Disables the unlimited bone-weight path for skinned vertices. |
| `r.GPUSkin.UnlimitedBoneInfluencesThreshold` | `16` | E846 | Reg | Sets the influence count threshold for that path if enabled. |
| `r.HDR.Display.ColorGamut` | `0` | E847 | Open | Selects the requested display color gamut for HDR. |
| `r.HDR.Display.OutputDevice` | `5` | E848 | Name | Chooses an HDR output transfer function and device mapping. The enumeration is version-specific. |
| `r.HDR.EnableHDROutput` | `1` | E849 | Name | Requests HDR output. The saved game preference separately disables display HDR. |
| `r.HDR.UI.CompositeMode` | `1` | E850 | Reg | Selects the compositing method for UI over HDR content. |
| `r.HDR.UI.Level` | `1.5` | E851 | Open | Scales the UI’s brightness in the HDR path. |
| `r.HDR.UI.Luminance` | `300` | E852 | Open | Requests a UI luminance target for HDR. |
| `r.Kuro.AutoCoolEnable` | `0` | E853 | Name | Requests disabling a Kuro automatic cooling feature. Its effect is unconfirmed and OS thermal policy remains independent. |
| `r.Kuro.AutoCoolUlEnable` | `0` | E854 | Open | Another Kuro cooling-related switch. The suffix and actual behavior are unresolved. |
| `r.Niagara.GPUCulling` | `1` | E855 | Open | Allows rejection of invisible Niagara work on the GPU. |
| `r.UniformBufferPooling` | `1` | E856, E857 | Open | Reuses uniform buffer allocations across draws. |
| `r.VelocityScreenSizeCull` | `1` | E858 | Reg | Allows small objects to be skipped in motion-vector rendering. |
| `magt.OptimizeGameThreadWaitingMTKVersion` | `1` | E859 | Open | Suggests a MediaTek-specific change to game thread waiting. No scheduling change was measured. |
| `r.Visibility.DynamicMeshElements.NumMainViewTasks` | `4` | E860 | Open | Sets the number of dynamic mesh collection tasks for the main camera. |
| `r.Visibility.DynamicMeshElements.NumShadowViewTasks` | `3` | E861 | Open | Sets dynamic mesh collection tasks for shadow views. |
| `r.Visibility.DynamicMeshElements.Parallel` | `True` | E862 | Open | Enables parallel collection of visible dynamic mesh elements. |
| `r.Visibility.FrustumCull.Enabled` | `True` | E863 | Open | Rejects primitives outside the camera frustum. |
| `r.Visibility.FrustumCull.NumPrimitivesPerTask` | `0` | E864 | Open | Sets work per frustum test task. Zero may select automatic sizing. |
| `r.Visibility.FrustumCull.UseFastIntersect` | `1` | E865 | Open | Requests optimized intersection tests for visibility. |
| `r.Visibility.FrustumCull.UseOctree` | `True` | E866 | Open | Uses an octree to avoid testing every object individually. |
| `r.Visibility.FrustumCull.UseSphereTestFirst` | `True` | E867 | Open | Checks a bounding sphere before more detailed visibility tests. |
| `r.Visibility.OcclusionCull.MaxQueriesPerTask` | `0` | E868 | Open | Controls how many occlusion queries share a task. Zero behavior is build-specific. |
| `r.Visibility.Relevance.NumPrimitivesPerPacket` | `0` | E869 | Open | Sets the work packet size for deciding which visible primitives matter. |
| `r.Visibility.SkipAlwaysVisible` | `1` | E870 | Open | Suggests skipping redundant tests on objects classified as always visible. |
| `r.Visibility.TaskSchedule` | `1` | E871 | Open | Selects the scheduling policy for visibility tasks. |
| `rhi.Bindless.Resources` | `Enabled` | E872 | Name | Requests bindless resource lookup. Requires compatible drivers and shaders. |
| `rhi.Bindless.Samplers` | `Enabled` | E873 | Name | Requests bindless indexing of texture filtering states. |

## Interface and tick scheduling

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `Slate.AbsoluteIndices` | `1` | E874 | Open | Requests absolute indexing for Slate UI draw geometry. |
| `Slate.AllowBackgroundBlurWidgets` | `0` | E875 | Open | Disables expensive blur behind Slate UI panels. |
| `Slate.TargetFrameRateForResponsiveness` | `60` | E876 | Open | Provides a UI responsiveness target. It does not cap the game simulation. |
| `Slate.TooltipIntroDuration` | `0.0` | E877 | Open | Sets the duration of the tooltip entrance animation to zero. |
| `Slate.TooltipSummonDelay` | `0.1` | E878 | Open | Sets the hover delay before a tooltip appears. |
| `TaskGraph.IgnoreThreadToDoGatherOn` | `0` | E879 | Open | Keeps the requested thread choice for task graph gather work. |
| `tick.AllowAsyncComponentTicks` | `1` | E880 | Open | Allows eligible component ticks to run off the main thread. |
| `tick.AllowAsyncTickCleanup` | `1` | E881 | Open | Allows tick completion cleanup to run asynchronously. |
| `tick.AllowAsyncTickDispatch` | `1` | E882 | Open | Allows scheduling of frame updates from workers. |
| `tick.AllowConcurrentTickQueue` | `1` | E883 | Open | Permits concurrent insertion of frame update tasks. |
| `tick.EnableSetGamePreTickFunction` | `1` | E884 | Open | Enables a game hook before the normal tick sequence. |
| `tick.SecondsBeforeEmbeddedAppSleeps` | `12` | E885 | Open | Sets an inactivity delay for an embedded application context. |

## Second pass controls and texture groups

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.Kuro.RadialBlur.Downsample` | `1` | E888 | Pass 2 | Enables a smaller radial blur pass. The client describes a 1280-pixel mobile long-edge cap. |
| `r.Kuro.NiagaraBlur.Downsample` | `4` | E889 | Pass 2 | Uses divisor four for the second Niagara blur pass. Leaves main scene size intact. |
| `r.Kuro.NiagaraBlur.SeparateDispersion` | `1` | E890 | Pass 2 | Separates color dispersion sampling from blur to reduce repeated texture reads. |
| `r.kuro.DataDistortionDownSample` | `1` | E891 | Pass 2 | Requests reduced resolution for a Kuro distortion buffer. May soften refractive effects. |
| `r.Kuro.SeparateTranslucencyBlur` | `0` | E892 | Pass 2 | Skips a depth-style blur on translucent effects. |
| `r.KuroVolumetricLight.RayMarchingStep` | `16` | E893 | Pass 2 | Uses 16 steps for light integration, the lower limit described by the client. |
| `r.Mobile.GTAO.NumAngles` | `1` | E894 | Pass 2 | Samples one direction for mobile ambient occlusion. Watch for edge noise. |
| `r.Shadow.MaxResolution` | `1024` | E895 | Pass 2 | Caps general shadow map dimensions at 1024 texels on applicable paths. |
| `r.Shadow.MaxCSMResolution` | `1024` | E896 | Pass 2 | Caps directional cascade dimensions at 1024 texels. |
| `r.Shadow.WholeSceneShadowCacheMb` | `96` | E897 | Pass 2 | Requests a 96 MB whole-scene shadow cache. Eviction can cause more redraws. |
| `r.Kuro.PlanarReflection.MaxCountPerFrame` | `1` | E898 | Pass 2 | Budgets one reflection update per frame on SingleActive. Deferred mirrors may lag. |
| `r.Kuro.PlanarReflection.MaxScreenPercentage` | `60` | E899 | Pass 2 | Caps SingleActive reflection capture size at 60 percent when its dynamic resolution is off. |
| `r.Kuro.Foliage.MobileGrassCullDistanceMax` | `3800` | E901 | Pass 2 | Cuts the mobile grass visibility ceiling to 3800 engine units. |
| `r.Kuro.Foliage.MobileGrass3_0CullDistanceMax` | `15000` | E902 | Pass 2 | Limits the separate Grass3_0 category to 15000 engine units. |
| `r.Kuro.Foliage.MobileFarCullDistanceMax` | `8500` | E903 | Pass 2 | Limits mobile far foliage visibility to 8500 engine units. |
| `r.Kuro.Foliage.MobileSuperFarCullDistanceMax` | `12000` | E904 | Pass 2 | Limits super-far mobile vegetation to 12000 engine units. |
| `r.HairStrands.Binding` | `1` | E919 | Reg | Allows strand hair to be attached to an animated mesh. |
| `r.HairStrands.Simulation` | `1` | E920 | Open | Enables simulation of supported hair strands. |
| `r.HairStrands.Strands` | `1` | E921 | Reg | Permits strand-based hair rendering when assets and shaders exist. |
| `r.Android.DisableVulkanSupport` | `0` | E922, P3, P36 | Reg | Leaves the Android Vulkan backend eligible. It is not a guarantee of selection. |
| `bSupportsOpenGL` | `True` | E926 | Open | Declares OpenGL support as a possible alternative backend. |
| `TextureLODGroups` | [8 groups](#texture-field-guide) | E929–936 | Field | Defines texture families and their permitted mip sizes, biases and filtering. See the field guide below. |

## Device profile and scalability

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `r.KuroFI.InternalResolutionScale` | `1.0` | P4 | Open | Sets the internal scale for Kuro frame interpolation. One requests nominal size. |
| `r.KuroTranslucentPrePass.OutputMotionVector` | `1` | P5 | Reg | Emits motion vectors from Kuro’s translucent prepass. |
| `r.Mobile.OutputVelocity` | `1` | P6 | Reg | Requests a mobile velocity buffer for temporal rendering. |
| `r.Vulkan.RobustBufferAccess` | `1` | P16 | Reg | Requests bounds-checked Vulkan buffer access where supported. |
| `sg.ViewDistanceQuality` | `4` | P17, U3 | Reg | Selects the distance scalability group for visible geometry. |
| `sg.AntiAliasingQuality` | `4` | P18, U4 | Reg | Chooses an anti-aliasing settings group. The tier-four block adjusts post-process AA. |
| `sg.ShadowQuality` | `2` / `3` | P19, U5 | Reg | Selects the shadow group. Profile tier two and saved tier three disagree. |
| `sg.PostProcessQuality` | `4` | P20, U6 | Reg | Chooses a post-processing group. Tier four changes bloom and motion blur. |
| `sg.TextureQuality` | `4` | P21, U7 | Reg | Chooses a texture group preset. The selected resource download is separate. |
| `sg.EffectsQuality` | `2` | P22, U8 | Reg | Selects the effects group that can affect particles and translucency. |
| `sg.FoliageQuality` | `1` | P23, U9 | Reg | Chooses the foliage group. Tier one does not select the supplied tier-four overrides. |
| `sg.ShadingQuality` | `4` | P24, U10 | Reg | Selects the material shading quality group. |
| `a.UseSwappyForFramePacing` | `1` | P27 | Name | Requests Swappy to pace frame presentation on Android where integrated. |
| `bEnableDynamicMaxFPS` | `False` | P28 | Open | Disables the profile’s dynamic upper frame rate adjustment. |
| `FrameRateLock` | `120` | P29 | Open | Requests a profile frame rate ceiling of 120. A separate saved setting requests 60. |
| `r.SetFramePace` | `120` | P30 | Name | Requests 120 FPS pacing. The game can override this value. |
| `r.VSync` | `1` | P31 | Reg | Requests synchronized presentation to limit tearing. |
| `rhi.SyncInterval` | `1` | P32 | Open | Requests a vertical blank interval for present synchronization. |
| `BaseProfileName` | `Android_VeryHigh` | P35 | Field | Sets Android_VeryHigh as the immediate parent of the G61x profile. The examined launcher uses this relationship. |
| `DeviceScore` | `3200` | P37 | Field | Sets a synthetic capability score. The Android download tier branch examined used the profile name. |

## Saved preferences and startup flags

| Key | Saved value | Source | Evidence | What it controls |
|---|---|---|---|---|
| `sg.ResolutionQuality` | `100.000000` | U2 | Reg | Requests 100 percent resolution through the scalability group. |
| `sg.KuroRenderQuality` | `2` | U11 | Reg | Selects the game-specific rendering preset. Exact tier mapping was not established. |
| `sg.KuroLocalRenderQuality` | `0` | U12 | Reg | Selects a separate local rendering tier. Its relationship to the main tier is unknown. |
| `sg.RayTracingQuality` | `0` | U13 | Reg | Requests the lowest or disabled ray tracing group where available. |
| `bUseVSync` | `True` | U16 | Field | Saves the player’s vertical sync preference. |
| `bUseDynamicResolution` | `False` | U17 | Field | Disables automatic changes to the game’s render resolution through this setting. |
| `ResolutionSizeX` | `2408` | U18 | Field | Stores the selected output width in pixels. |
| `ResolutionSizeY` | `1080` | U19 | Field | Stores the selected output height in pixels. |
| `LastUserConfirmedResolutionSizeX` | `2408` | U20 | Field | Remembers the last accepted width for restoring display changes. |
| `LastUserConfirmedResolutionSizeY` | `1080` | U21 | Field | Remembers the last accepted height for restoring display changes. |
| `WindowPosX` | `-1` | U22 | Field | Horizontal window location. Negative one leaves placement to the platform. |
| `WindowPosY` | `-1` | U23 | Field | Vertical window location. Negative one leaves placement to the platform. |
| `FullscreenMode` | `1` | U24 | Field | Selects a window presentation mode. Android can manage fullscreen independently. |
| `GameQualitySettingLevel` | `2` | U25 | Field | Stores Kuro’s overall game quality selection. |
| `LastConfirmedFullscreenMode` | `1` | U26 | Field | Remembers the accepted presentation mode for rollback. |
| `PreferredFullscreenMode` | `0` | U27 | Field | Stores the preferred presentation mode when entering fullscreen. |
| `Version` | `5` | U28 | Field | Identifies the user settings schema used to validate saved preferences. |
| `AudioQualityLevel` | `0` | U29 | Field | Selects an audio quality preset. |
| `LastConfirmedAudioQualityLevel` | `0` | U30 | Field | Remembers the last accepted audio preset. |
| `FrameRateLimit` | `60.000000` | U31 | Field | Stores a 60 FPS upper limit. This conflicts with the profile request of 120. |
| `FramePace` | `60` | U32 | Field | Stores 60 FPS pacing for the user settings path. |
| `DesiredScreenWidth` | `1280` | U33 | Field | Stores a desired width for resolution calculations. It is not a measured render width. |
| `bUseDesiredScreenHeight` | `False` | U34 | Field | Disables using the desired height as the scaling basis. |
| `DesiredScreenHeight` | `720` | U35 | Field | Stores a reference height for optional resolution scaling. |
| `LastUserConfirmedDesiredScreenWidth` | `1280` | U36 | Field | Remembers the last accepted reference width. |
| `LastUserConfirmedDesiredScreenHeight` | `720` | U37 | Field | Remembers the last accepted reference height. |
| `LastRecommendedScreenWidth` | `-1.000000` | U38 | Field | Holds a benchmark-recommended width. Negative one indicates no recorded recommendation. |
| `LastRecommendedScreenHeight` | `-1.000000` | U39 | Field | Holds a benchmark-recommended height. Negative one indicates no recorded recommendation. |
| `LastCPUBenchmarkResult` | `-1.000000` | U40 | Field | Stores the last CPU benchmark result. Negative one is a sentinel. |
| `LastGPUBenchmarkResult` | `-1.000000` | U41 | Field | Stores the last GPU benchmark result. Negative one is a sentinel. |
| `LastGPUBenchmarkMultiplier` | `1.000000` | U42 | Field | Scales the stored GPU benchmark result. One applies no adjustment. |
| `bUseHDRDisplayOutput` | `False` | U43 | Field | Disables HDR output in saved preferences despite the engine-side HDR request. |
| `HDRDisplayOutputNits` | `1000` | U44 | Field | Stores the target peak brightness in nits for HDR output. |
| `Culture` | `en` | U47 | Field | Requests the English locale. This is the only language override in the snapshot. |
| `LastOpened` | `Client` | U50 | Field | Names the last shader pipeline cache selected by the engine. |
| `r.MotionBlurQuality` | `0` | S6 | Reg | Disables motion blur in the tier-four post-processing preset. |
| `-DeviceProfile` | `Android_Mali_G61x` | T1, C1 | Field | Requests the named Android rendering profile at startup. Both command files agree. |
| `-ForceEnableCSharpEnvironment` | `present` | T1 | Field | Requests the managed C# environment. Only the top-level command file carries this switch, and startup did not confirm its use. |

## Texture field guide

`Paths` registers each listed search root relative to the running game. Each occurrence adds a directory. A plugin content path alone does not imply that its code runs on Android. `%GAMEDIR%` is an engine substitution. `CVars=` in a device profile wraps an individual variable assignment. `BaseProfileName` links the child to its parent. A section such as `[ShadowQuality@2]` applies only when that scalability tier is used.

| TextureLODGroups field | Meaning |
|---|---|
| Group | Texture family targeted by this rule. |
| MinLODSize | Requested lower bound on the selected mip dimension. |
| MaxLODSize | Requested upper bound, limited by available cooked mips. |
| LODBias | Offset applied to detail selection. Negative values prefer finer detail where available. |
| MinMagFilter | Filter for shrinking and magnifying texture samples. Anisotropic filtering improves oblique surfaces. |
| MipFilter | Point chooses one mip level. Linear can interpolate between adjacent levels. |
| MipGenSettings | Method used to generate mipmaps during asset preparation. Changing it cannot regenerate shipped textures. |

| Family | Content | Min | Max | Bias |
|---|---|---:|---:|---:|
| `TEXTUREGROUP_World` | World surface colors | 1 | 1024 | -1 |
| `TEXTUREGROUP_WorldNormalMap` | World surface orientation | 1 | 1024 | -1 |
| `TEXTUREGROUP_WorldSpecular` | World reflectivity | 1 | 1024 | -1 |
| `TEXTUREGROUP_Character` | Character surface colors | 0 | 2048 | -1 |
| `TEXTUREGROUP_CharacterNormalMap` | Character surface orientation | 0 | 2048 | -1 |
| `TEXTUREGROUP_CharacterSpecular` | Character reflectivity | 0 | 2048 | -1 |
| `TEXTUREGROUP_Effects` | Effect textures | 1 | 1024 | 0 |
| `TEXTUREGROUP_Terrain_Weightmap` | Terrain layer blending | 1 | 1024 | 0 |
