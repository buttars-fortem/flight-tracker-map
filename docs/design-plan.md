# Flight Track Map — pen.dev mockup plan

## Context
INSTRUCTIONS.md asks for a SvelteKit + shadcn-svelte + MapLibre flight-track app. One bonus item is "Design it first in pen.dev and commit the design file; we'll compare the build against it." `flight-track-map.pen` is open in pen.dev and empty: one "Page 1" and no variables. The goal is a full mockup that covers every screen, state and edge case in the spec and bonus, and that serves as the build reference. The user chose **light + dark themed tokens** and a **generated map image** background (light and dark versions).

All work goes through `mcp__pencil__execute` on `file:///Users/brandonbuttars/CODE/HIRING_EXERCISE/flight-tracker-map/flight-track-map.pen`. There is no other file I/O.

## Design direction
- shadcn-svelte "neutral" look: Inter for UI, JetBrains Mono for numerics (time, lat/lon, speeds), radius 8, 1px borders, very light shadows only on floating panels.
- Small palette: neutrals plus one accent (primary = near-black in light, near-white in dark). The semantic threat colors are the spec's: threat red `#DC2626`, unknown gold `#D4A017`, friendly blue `#2563EB`.
- Desktop canvas 1440×900. The map fills the viewport. Panels float in the corners as compact cards:
  - top-left: Simulation
  - bottom-left: Filters
  - top-right: Track list
  - bottom-right: Details (only when a track is selected)
  - top bar strip: connection status, theme toggle, layers, basemap, perf toggle
- Altitude encoding: marker size scales with altitude, plus a small mono label "1,240 m" beside each marker (it can be toggled in the layers panel).
- Classification icons (lucide): drone `drone`/`rotate-3d` fallback, plane `plane`, bird `bird`, unknown `circle-help`. Each sits on a rotated chevron so heading is visible.

## Pages & frames

### Page "Foundations"
1. **Tokens board**: color swatches for light and dark, the type scale, the threat colors.
2. **Components** (reusable, with variants where useful):
   - `Panel`: header (title, count/badge slot, collapse/drag handle) and body slot. App-level wrapper over Card.
   - `MetricTile`: label, mono value, unit, optional delta/warn tone.
   - `TrackRow`: id, class icon, threat badge, speed. Variants: default / hover / selected / hidden (per-track hide).
   - `ThreatBadge`: threat / unknown / friendly.
   - `TrackMarker`: 4 classes × 3 threats, with variants for state default / selected (ring + halo) / faded (0.5). Includes the altitude label.
   - Buttons: primary, secondary, ghost, icon. States: default, hover, focus-ring, disabled.
   - Toggle / toggle-group (`aria-pressed` look): off, on, focus.
   - Select (closed and open with list), Slider (single and range), Input (default, disabled, error), Switch, Tooltip, Toast (success, error, info), Banner (reconnecting).
   - Timeline scrubber: track, thumb, elapsed/total readout.

### Page "Screens" (top-level 1440×900 frames, `clip:true`, light unless noted)
Core spec:
1. **Playing — default.** 24 tracks moving, no selection, no trails, Play disabled, Pause/Stop enabled, track-count input disabled, 1× speed, 4 Hz, timeline at 00:47 / 02:00, Filters at no restriction "24 / 24 visible".
2. **Track selected.** Row highlighted, marker emphasized, others at 0.5 opacity, selected trail drawn over the current lap. Details panel live: id, class, threat, altitude m, speed m/s, heading °, lat/lon, progress bar.
3. **Show all trails on.** Every visible track draws its trail and the toggle is pressed.
4. **Paused, scrubbed.** Pause disabled, Play enabled, scrubber dragged with a hover time tooltip, trails shortened to match.
5. **Stopped.** Time 00:00, tracks at start positions, no trails, selection cleared, Details hidden, Stop disabled, track-count input enabled.
6. **Stopped — editing track count.** Valid entry 36 → "Apply" button. Plus an invalid entry (0 / 51) with an inline error "1–50".
7. **Track set regenerated.** New snapshot after the count change, toast "Track set regenerated — 36 tracks".
8. **409 rejected.** Error toast "Track count can only change while stopped". This is the second-tab race case.
9. **Filters active.** Classification multi-select (drone + plane), threat multi-select (threat), speed range 20–120 m/s, altitude range 100–2,000 m, "7 / 24 visible", Clear all enabled, list shortened.
10. **Filters match nothing.** Empty state in the list "No tracks match the filters" with a Clear filters action, map empty, "0 / 24".
11. **Selected track filtered out.** Shows selection cleared and Details closed (with an annotation note).
12. **Connecting (pre-snapshot).** Skeleton panels, map with no markers, status "Connecting…", controls disabled.
13. **Disconnected / reconnecting.** Warning banner, last-known markers dimmed, controls disabled, status dot amber.
14. **Speed and tick-rate selects open.** Dropdown states (0.5/1/2/4×, 1/4/10/16 Hz).
15. **Dark theme** versions of screens 1 and 2 (theme toggle shown on).

Bonus:
16. **Follow mode.** Follow toggle in Details is pressed, camera centered on the selected track, "Fit to bounds" button in the map controls.
17. **Sortable list + per-track hide.** Column headers with sort arrows (speed desc active), eye toggles, a hidden row state, and a hidden marker absent from the map.
18. **Polygons and points.** Draw mode toolbar (point / polygon / cancel), a polygon mid-draw with vertex handles, a saved no-fly polygon (red hatched fill + label), labeled points, a Polygons panel list with delete, and a name dialog when a shape is finished.
19. **Layers popover.** Toggles for markers, trails, altitude labels, basemap labels, polygons.
20. **Basemap switcher.** Popover with thumbnails for liberty / bright / positron / dark. The state is preserved (selection plus trails visible).
21. **Draggable panels.** One panel mid-drag with a ghost, corner snap targets highlighted, and an annotation about resize snapping.
22. **Performance sheet open.** Right-edge Sheet with FPS + frame time, per-tick render cost, JS heap (labeled "Chrome only"), and received vs configured tick rate (with a divergence warning tone), plus the extras: long frames, socket bytes/s, ping RTT, interpolation lag, DOM nodes, each with a sparkline. It also has a closed-state toggle tab.
23. **Keyboard focus.** Focus rings on a toggle and a scrubber, with an `aria-pressed` annotation.
24. **Two tabs synced.** Two scaled-down browser frames side by side showing the same state, plus a note.

Each screen gets a small caption frame above it (title + which spec bullets it covers) so reviewers can map design to requirement.

## Build order (execute calls)
0. Write this plan to `/Users/brandonbuttars/CODE/HIRING_EXERCISE/flight-tracker-map/exercise-plan.md` (requested by user; first action after approval).
1. `SetVariables`: themed tokens (bg, card, border, muted, fg, muted-fg, primary, ring, threat colors, mono/sans fonts, radius).
2. Create pages "Foundations" and "Screens" and rename Page 1. Start `Generate("ai", …)` for the light and dark map backgrounds early, as fills on two reusable `MapBackground` frames (light, dark).
3. Build the components (Panel, rows, markers, controls, toasts), screenshot each group, fix problems.
4. Build screen 1 fully from instances, then verify it (bounds/problems + screenshot).
5. Copy screen 1 → each later screen and change it via `descendants`/Update, so everything stays consistent. Verify each screen as it is finished, with placeholder flags on/off.
6. Build the dark variants with `theme:{mode:"dark"}` on the copied frames and the dark map fill.
7. Final pass: a problems visitor across both pages and a screenshot of the Screens page.

## Verification
- After each section: run `Get` with a `ctx.problems` visitor (with `resolveInstances:true`) and take a `TakeScreenshot` of that frame only.
- Checklist per screen: button enabled/disabled matrix matches the state; units are metric everywhere (m, m/s); visible/total counts are consistent with the list; selection, fade and details rules hold; no clipped text; contrast is OK in both themes.
- End: list the frame names created, so the user can open the "Screens" page.

## As built (deviations from the plan above)
- Built on the linked `shadcn.lib.pen` library: its Button, Badge, Switch, Select, Input, Tooltip, Dropdown/List Item and Progress components, plus its tokens and `5:Mode` Light/Dark theme axis. App tokens (threat colors, soft tints, status tints, halo and area fills, scrim, modal-scrim, ring-line, glyph-outline) are themed on the same axis.
- `TrackMarker` is a variants component: class (plane/drone/bird/unknown) × threat × state (default / selected / dimmed). There is no disc or caret: the custom glyph points up at 0° and the whole glyph rotates to the heading. Selected adds a halo; dimmed is 0.5 opacity.
- Marker labels always show the ID. ALT, SPD and DIST (distance from the system center, in m) are toggled with the Labels chips in the Tracks panel. The map toolbar's "Track data: All | Selected" limits the data to the selected track.
- `SystemCenter` reticle at 40.347600, −111.758776, with range rings every 1,000 m. It sits at 40% opacity at rest; on hover it goes to full strength and shows its coordinates. The selected track gets a dashed measure line with its distance.
- Altitude is shown as a label, not as marker size.
- Mock track positions are re-spaced so no marker, label, ring label, toast or panel overlaps. An automated collision check passes on all 27 screens.
- Details shows an empty state instead of hiding. The list puts the speed unit in the header and has a per-track eye toggle on every screen.
- Screens page, 45 frames, numbered in reading order by section. Simulation & server state: 01 playing · 02 paused/scrubbed · 03 stopped · 04 count edit · 05 count invalid · 06 command pending · 07 regenerating · 08 regenerated (36) · 09 tick-rate menu. Map, markers & trails: 10 selected · 11 all trails · 12 trail resets on loop · 13 data selected-only · 14 hover states · 15 zoomed-out label priority + clusters · 16 follow + fit bounds. Filters & track list: 17 filters active · 18 no matches · 19 selection filtered out · 20 sort + hide. Connection, errors & multi-client: 21 connecting · 22 reconnecting · 23 409 rejected · 24 server error + retry · 25 two tabs synced. Map tools: 26 polygons & points · 27 polygon save dialog · 28 polygon delete confirm · 29 layers · 30 basemaps. Panels & layout: 31 panel visibility · 32 panels hidden · 33 draggable panels · 34 performance sheet · 35 keyboard · 36 laptop 1366×768 + collapsed panel. Dark theme: 37–38 dark playing / selected · 39–41 dark sheet / banner / popover + toast · 42 dark save dialog · 43 dark tick-rate menu · 44 dark keyboard focus · 45 dark filters match nothing.
- Panel visibility (added on request): a Panels button in the map toolbar opens a list of Simulation / Filters / Tracks / Details, each with a Visible / Hidden toggle, plus Show all / Hide all. Hidden panels keep their state, and the button shows a hidden-count badge.
- App bar: one full-width floating card (16 px margin, rounded) above everything, with brand + connection on the left, Track data in the center and tools on the right. Panels start below it.
- Performance sheet: a card under the app bar on the right edge. When it opens, the right panels and map controls slide left by its width and stay visible, and the map recenters in the remaining space.
- Default panel layout: Tracks + Details stacked on the left, Simulation + Filters stacked on the right.
- Map controls (zoom/compass + fit-to-bounds, now a corner-bracket icon) sit at the far right edge, with the right panels to their left. With the Performance sheet open, the order from the right is sheet, then controls, then panels.
- The header bar has a Fullscreen toggle at the far right, after a divider.
- Right-edge map control column: zoom/compass, then fit-to-bounds. The header bar icons are Panels, Layers, Basemap, Polygons, Theme, Performance, then a divider and Fullscreen.
- `ClassGlyph` component (class × tone) reuses the map marker shapes. The track list rows use it, so list icons match the map exactly (unrotated, threat-colored).
- Label settings (Labels chips, Track data) change only the text beside markers on the map. The Details panel always shows every field.
- Only the selected track gets an outline (halo). There is no threat ring; threat is carried by color plus the badge in the list and Details. Every panel header has a collapse chevron.
- Filters class chips and the Details header use `ClassGlyph` (neutral / inverse tones were added for chips).
- Per-track hide is counted separately from filters ("1 hidden" chip in Tracks).
- Map label rules (priority, declutter order, clusters) are documented on the Foundations Components board.

## Design file organization (for implementation)
- **Foundations page:** boards stacked in build order.
  - **Tokens:** light/dark color swatches, type scale, spacing, radius, elevation.
  - **Primitives:** ThreatBadge, Panel, MetricTile, FieldRow, SegmentedItem, FilterToggle, RangeSlider, StatusPill, TrackRow, NavControl, CountBadge.
  - **Map Symbols:** TrackMarker, ClassGlyph, SystemCenter, ClusterBubble, MeasureLabel, PolygonLabel, MapPoint, FollowChip, plus the Map Label Rules card.
  - **App Chrome:** AppBar, MapControls.
  - **Panels:** SimulationPanel, FiltersPanel, TracksPanel, DetailsPanel and PolygonsPanel. Each is a variants component with one variant per designed state, so each maps 1:1 to a Svelte panel component and its states.
  - **Overlays & Feedback:** Toast (with optional action), Banner, LayersPopover, BasemapPopover, PanelsPopover, PolygonDialog (save/delete), PerformanceSheet, KeyboardHints, DrawToolbar, SnapHint.
  - **Map Backgrounds.**
  - **Dark Preview:** every component and state as instances in the Dark theme, plus all TrackMarker variants and map symbols on the dark basemap.
- **Screens page:** a Screen Index, then 7 sections in build order:
  1. Simulation & server state
  2. Map, markers & trails
  3. Filters & track list
  4. Connection, errors & multi-client
  5. Map tools
  6. Panels & layout
  7. Dark theme
- Every screen is assembled from component instances: panels by variant, the app bar and other one-structure components by overrides. Screen numbers stay stable.
