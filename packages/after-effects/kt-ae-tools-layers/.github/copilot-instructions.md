# KT After Effects Layer Tools - AI Agent Instructions

## Core Module Structure

- **`KT_Layers.ts`**: Main singleton module that instantiates and exports `KT_Layers` with submodules: `add`, `move`, `effects`, `find`, `keys`, `offset`, `sort`, `time`
- **ExtendScript Compatibility**: Targets ES3 with CommonJS modules for Adobe's scripting environment
- **Singleton Pattern**: Classes like `__KT_Layers` instantiated as `const KT_Layers = new __KT_Layers()`

### Functional Areas

- **`add.ts`**: Creates/adds layers to compositions (currently stubbed)
- **`move.ts`**: Moves layers within compositions (currently stubbed)
- **`effects.ts`**: Manages layer effects (currently stubbed)
- **`find.ts`**: Layer search with complex filtering (name, type, properties, custom checks)
- **`keys.ts`**: Keyframe manipulation utilities (currently stubbed)
- **`offset.ts`**: Layer offset operations (currently stubbed)
- **`sort.ts`**: Layer sorting/reordering (currently stubbed)
- **`time.ts`**: Time-related layer operations (currently stubbed)
- **`FilterChainBuilder.ts`**: Generic filter chain system for layer searches with common string matching modes

## Build System

- **Primary Build**: `npm run build` → invokes `kt-build`
- **Test Builds**:
    - `npm run build-tests` → builds `src/tests/index.test.ts` to `dist.test/index.test.js` (minified)
    - `npm run debug-build-tests` → same build without minification
- **Configuration**: `kt.config.json` defines build inputs/outputs and options

## Testing Workflow

- Uses `kt-testing-suite-ts` framework
- Tests located in `src/tests/` (not `tests/` root)
- Import testing utilities: `describe`, `it`, `expect`, `runTests`, `beforeAll`, etc.
- Testing suite repos: https://github.com/Octopodo/kt-testing-suite-core/tree/master and https://github.com/Octopodo/kt-testing-suite-ae
- **Important**: To run tests, import the current testing file in `index.test.ts` and comment out other test imports

## Code Conventions

### Language & Naming

- ✅ **Comments**: Always write in English, even if user requests in another language
- ✅ **Naming**: Always use English for variables, functions, classes, etc., regardless of user's language
- ✅ **Private Methods**: Double underscore prefix (`__sanitizeValues`, `__initCommonModes`)
- ✅ **Type Definitions**: Inline interfaces for options objects (`LayerSearchOptions`, `FilterTemplate`)

### ExtendScript Compatibility

- ❌ **Modern Features**: No Promises, async/await, or ES6+ syntax unsupported by ExtendScript
- ❌ **Array/Object Methods**: Avoid incompatible methods like `forEach`, `map`, `filter`, etc.

### After Effects API Usage

- **Global Objects**: Direct access to `app.project`, `app.project.activeItem`, `$.writeln` (ExtendScript globals)
- **Item Types**: Uses `types-for-adobe` definitions (After Effects 23.0)
- **Layer Access**: `comp.layer(index)` (1-indexed), `comp.numLayers` for iteration
- **Type Guards**: Import from `kt-ae-is-checkers` (`is.comp()`, `is.layer()`, etc.)
- **Documentation**: https://ae-scripting.docsforadobe.dev/ https://extendscript.docsforadobe.dev/

### Error Handling & Validation

- **Type Safety**: Strict TypeScript with comprehensive type guards before operations
- **Layer Checks**: Always verify `is.layer()` before casting to `AVLayer`
- **Comp Resolution**: Handle both single items and arrays, with fallback to `app.project.activeItem`
- **Return Types**: Methods return appropriate types or empty arrays/false to indicate failure

## Dependencies & Ecosystem

- **`kt-core`**: Framework foundation providing old JS libs like json2.js - https://github.com/Octopodo/kt-core
- **`kt-ae-is-checkers`**: Type guard utilities for AE items (`is.comp()`, `is.layer()`, etc.)
- **`types-for-adobe`**: AE API type definitions (After Effects 23.0)
- **Build Tools**: `kt-extendscript-builder` for compilation

## Common Patterns

### Filter Chain Pattern

The `FilterChainBuilder` provides a reusable filtering system:

- Define filter template with property names and filter functions
- Auto-modes: `exact`, `startsWith`, `endsWith`, `contains` (for `null` template values)
- Custom filter functions: `(item, filters, caseSensitive) => boolean`
- Boolean filters: `(layer, filters) => filters.length === 0 || layer.property === filters[0]`
- Sanitization: Converts options to normalized filter arrays
- Usage: `factory.sanitize(options)` → `factory.filter(item, sanitized)`

### Layer Search Pattern

```typescript
// Get comps (array or single, with fallback to active)
let comps: CompItem[] = [];
if (options.comps) {
    // Normalize to array and validate with is.comp()
}
if (comps.length === 0) {
    comps = [app.project.activeItem as CompItem];
}

// Iterate comps and layers (1-indexed)
for (let c = 0; c < comps.length; c++) {
    const comp = comps[c];
    if (!is.comp(comp)) continue;

    for (let l = 1; l <= comp.numLayers; l++) {
        const layer = comp.layer(l) as AVLayer;
        if (!is.layer(layer)) continue;

        // Apply filters and collect results
    }
}
```

### Stub Implementation

New features start as empty class bodies for API compatibility:

```typescript
class __KT_Layers_Add {}
const KT_LayersAdd = new __KT_Layers_Add();
export { KT_LayersAdd };
```

## File Organization

- **Source**: `src/` contains all TypeScript source files
- **Tests**: `src/tests/` (not root-level `tests/`)
- **Build Output**: `dist/` for main build, `dist.test/` for test builds
- **Config**: `kt.config.json` for build configuration (not tsconfig.json)

## Don'ts

- ❌ Do not use modern JavaScript features unsupported by ExtendScript (Promises, async/await, ES6+ syntax)
- ❌ Do not use spread operator on objects
- ❌ Do not use Array/Object methods incompatible with ExtendScript
- ❌ Do not write tests unless explicitly asked
- ❌ Do not modify `tsconfig.json` or `kt.config.json` unless instructed
- ❌ Do not write docs unless explicitly asked

## Writing Documentation

### Documentation Structure

- **Root MD file**: Brief project overview, relevant usage examples, links to `docs/` folder and related repos
- **Detailed docs**: `docs/` folder with per-module documentation files
- **Index of Contents**: Always include at start of documentation file

### Documentation Style

- **Function Documentation**:
    - Brief description
    - Parameter types, defaults (if any), and return types in table format
    - Type links: Use `{@link TypeName}` format for types in this codebase
- **Module References**:
    - In module docs: Use `KT_Layers.moduleName` format (e.g., `KT_Layers.find`)
    - In API indexes: Just the method name without `KT_Layers.` prefix
- **Emojis**: Use wisely to highlight important sections or notes
- **Style Consistency**: Follow existing documentation patterns in the codebase
