# Character Creator 3D - AI Agent Instructions

## Project Overview
This is a **no-build** 3D character creator MVP using Three.js with ES6 modules loaded directly in the browser. The app generates procedural character parts (heads, hair, outfits) using primitive geometries as placeholders for future GLB assets.

## Architecture Patterns

### Data-Driven Categories
- All character options are defined in `src/data/catalog.json` with `primitive` field mapping to geometric shapes
- The `getOption()` function in `app.js` bridges catalog data to Three.js mesh creation
- Add new character parts by extending the catalog JSON and adding corresponding primitives in `primitiveMesh()`

### State Management Pattern
- Global state lives in `src/js/state.js` with explicit getter/setter functions
- State structure: `{catalog, choices, seed, bodyScale{x,y,z}, colors{skin,hair,outfit}}`
- UI changes trigger state updates which then rebuild 3D meshes via `rebuildHeadHairOutfit()`

### Deterministic Randomization
- Uses custom PRNG (`cyrb128` + `mulberry32`) in `random.js` for reproducible results
- Seed strings generate identical character configurations across sessions
- Call `rngFromSeed()` to get both random function and normalized seed string

### Three.js Scene Structure
```
scene
├── body (CapsuleGeometry mesh)
├── headNode (Group at y=2.15)
├── hairNode (Group at y=2.25) 
└── outfitNode (Group at y=1.2)
```

## Key Development Workflows

### Adding New Character Parts
1. Add option to appropriate category in `catalog.json` with `primitive` field
2. Implement primitive geometry in `primitiveMesh()` switch statement
3. Colors auto-apply via material traversal in `updateMaterials()`

### Adding New Categories
1. Add category object to `catalog.json` with unique `id` and `options` array
2. UI controls auto-generate from catalog data - no manual UI code needed
3. Access choices via `getChoice(categoryId)` and `setChoice(categoryId, optionId)`

### Memory Management Pattern
- Always call `clearGroup(group)` before adding new meshes to prevent memory leaks
- Pattern: geometry/material disposal happens automatically in `clearGroup()`
- Three.js objects stored in global variables for direct scene manipulation

### Testing Randomization
- Use seeded random with specific strings for consistent test scenarios
- Debug panel shows current state JSON for verification
- Test preset save/load with known character configurations

### Asset Pipeline (Future)
- Designed for GLB replacement: each primitive represents a future 3D asset
- `clearGroup()` pattern allows hot-swapping geometries without memory leaks
- GLB assets should maintain same positioning/scaling as primitives for seamless replacement
- Future assets can include blendshapes/morph targets for facial expressions and body morphing

## Browser Compatibility Notes
- ES6 modules via CDN (Three.js 0.160.0 from unpkg)
- Uses `preserveDrawingBuffer: true` for PNG export functionality
- No build step required - open `index.html` directly

## Code Conventions
- Compact, minified-style JS (production-ready compression)
- Three.js objects stored in global variables for direct manipulation
- Event listeners bind directly to DOM IDs without frameworks
- State changes trigger immediate 3D scene updates

## Testing & Debugging
- Use specific seed strings (e.g., "test123") for reproducible character generation
- Debug panel displays live state JSON for verification
- Test preset functionality: save character → reload page → load preset
- Verify memory cleanup by monitoring browser dev tools during part swapping

## Performance Considerations
- Primitive geometries are lightweight placeholders for future complex assets
- `preserveDrawingBuffer: true` enables PNG export but impacts performance
- Scene limited to ~10 meshes total for mobile compatibility
- Use `clearGroup()` pattern to prevent memory accumulation during customization

## Critical Files
- `catalog.json`: Character part definitions and primitive mappings
- `app.js`: Main 3D rendering and UI binding logic
- `state.js`: Centralized state management with explicit exports
- `index.html`: Module loading and layout structure