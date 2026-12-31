---
name: react-bits
description: Local copy of the React Bits component library (DavidHDev, MIT) — 240+ animated React components in components/ (Animations, Backgrounds, Components, Micro, TextAnimations). Use when a page needs ONE signature effect (tilting card, animated background, text animation, micro-interaction): pick a component from the catalog, copy its folder into the project source, adapt it. Never stack more than one animated background plus one interactive effect per page.
---

# React Bits — local component catalog

Source: https://github.com/DavidHDev/react-bits (MIT license). This folder vendors the
library's `src/content` tree under `components/`, so Claude can read and copy any
component without network access.

## How to use

1. Pick ONE component for the job (two at most per page: one background + one
   interactive/text effect). More than that reads as AI slop, not cinema.
2. Copy the component's folder from `components/<Category>/<Name>/` into the
   project's source (e.g. `client/src/components/`), keeping its `.jsx`/`.tsx`
   and `.css` files together.
3. Check its imports before pasting: some components need `gsap`, `motion`,
   `three`/`@react-three/fiber` or `ogl`. Install only what the chosen
   component actually imports.
4. Adapt colors/typography to the project's palette and tokens. Respect
   `prefers-reduced-motion`, keep the hero's LCP content painted visible on
   first render, and verify on mobile — several backgrounds are WebGL and
   must degrade gracefully on low-end phones.

## Catalog

**Animations** — AnimatedContent, BlobCursor, ClickSpark, Crosshair,
CrystalizedBall, Cubes, CursorGrid, DitherVeil, ElasticMesh, ElectricBorder,
ElectricLogo, FadeContent, GhostCursor, GlareHover, GlowCursor, GradualBlur,
HalftoneReveal, ImageTrail, LaserFlow, LogoLoop, Magnet, MetaBalls,
MetallicPaint, NeonLogo, Noise, OrbitImages, PixelSwap, PixelTrail,
PixelTransition, Ribbons, RippleDistortion, ScrollExpand, ShapeBlur,
SplashCursor, StarBorder, StickerPeel, Strands, SwarmCursor, TargetCursor

**Backgrounds** — AcidSquares, AeroShards, Antigravity, Aurora, Balatro,
Ballpit, Beams, CRTWarp, ColorBends, DarkVeil, Dither, DotField, DotGrid,
EvilEye, FaultyTerminal, Ferrofluid, FloatingLines, FluxLines, Galaxy,
GhostFibers, GradientASCII, GradientBlinds, GradientWaves, Grainient,
GridDistortion, GridMotion, GridScan, Heatwave, HoloMosaic, Hyperspeed,
Iridescence, LetterGlitch, LightPillar, LightRays, LightTunnel, Lightfall,
Lightning, LineSpiral, LineWaves, LiquidChrome, LiquidEther, MagicRings,
MagnetLines, MicroSlats, MoltenMetal, NeonGlyphs, Orb, ParticleRays,
Particles, PatternWaves, PixelBlast, PixelSnow, Plasma, PlasmaWave, Prism,
PrismaticBurst, Radar, RippleGrid, Scanner, ShapeGrid, ShapeWaves, SideRays,
Silk, SlicedWaves, SoftAurora, Threads, Topography, Waves, WebThreads

**Components** — AccordionGallery, AnimatedList, BorderGlow, BounceCards,
BubbleMenu, CardNav, CardSwap, Carousel, ChromaGrid, CircularCarousel,
CircularGallery, Counter, CurvedInput, DecayCard, DepthCarousel, Dock,
DomeGallery, DriftWall, ElasticSlider, FlexCarousel, FlowingMenu, FluidGlass,
FlyingPosters, Folder, GlassIcons, GlassSurface, GooeyNav, HoloCard,
InfiniteMenu, InfiniteSpiral, Lanyard, LineSidebar, LiquidDrag, MagicBento,
Masonry, ModelViewer, MorphSlider, OptionWheel, PillNav, PixelCard,
ProfileCard, ReflectiveCard, ScrollStack, SpecularButton, SpotlightCard,
Stack, StaggeredMenu, Stepper, TiltedCard

**Micro** — ActivityRibbon, AgentGate, AgentRelay, BellToggle, BranchedMenu,
CallChip, ChapterRail, CodeSlots, CometDial, ContextMeter, DodgeField,
FlipCard, FlyingButton, FocusLens, FoldSend, FolderFloat, FuseButton,
GhostComplete, GlideSelect, HoldButton, JellyRadio, KeyReveal, LatticeLoader,
MentionDeck, PaperCrumple, PeekRating, PinCluster, PromptBar, PulseHeart,
RefineFrame, RewriteDiff, RubberSegment, ScrubField, Shredder, SignalOrb,
SlideCommit, SlingButton, SloshGauge, SourceStack, SpringCheck, SquishSwitch,
StatusMark, SwipeRow, SwipeToast, TearTicket, ThoughtLine, TimeWheel,
TrimRange, VoicePill, WakeSlider, WarmTooltip

**TextAnimations** — ASCIIText, BlurText, CircularText, CountUp, CurvedLoop,
DecryptedText, DepthText, EchoText, FallingText, FoldText, FuzzyText,
GlitchText, GradientText, MaskedHeading, NeonText, ParticleText, RotatingText,
ScrambledText, ScrollFloat, ScrollReveal, ScrollVelocity, ShinyText, Shuffle,
SplitFlapText, SplitText, StrokeText, TechText, TextCursor, TextLoop,
TextPressure, TextType, TrueFocus, VariableProximity, WarpText
