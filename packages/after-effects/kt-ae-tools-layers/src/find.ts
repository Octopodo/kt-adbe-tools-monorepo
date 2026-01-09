import { KT_FilterChainFactory } from "kt-core";
import { KT_AeIs as is } from "kt-ae-is-checkers";
import { layersToArray } from "./layersToArray";

export type AnyLayer = AVLayer | Layer | TextLayer | CameraLayer | LightLayer | ShapeLayer;

export type LayerSearchOptions = {
    name?: string | string[] | RegExp | RegExp[];
    comps?: CompItem | CompItem[];
    layers?: Layer | Layer[] | AVLayer | AVLayer[] | LayerCollection;
    startsWith?: string | string[] | RegExp | RegExp[];
    endsWith?: string | string[] | RegExp | RegExp[];
    contains?: string | string[] | RegExp | RegExp[];
    caseSensitive?: boolean;
    visible?: boolean;
    type?: string | string[];
    selected?: boolean;
    locked?: boolean;
    shy?: boolean;
    solo?: boolean;
    guide?: boolean;
    adjustment?: boolean;
    effects?: boolean;
    check?: (layer: AVLayer) => boolean;
};

type LayerFindOptions =
    | LayerSearchOptions
    | string
    | string[]
    | RegExp
    | RegExp[]
    | AVLayer
    | AVLayer[]
    | Layer
    | Layer[]
    | LayerCollection;

class __KT_LayersFind {
    private searchFilter = new KT_FilterChainFactory({
        name: null, // Auto → exact
        startsWith: null, // Auto → startsWith
        endsWith: null, // Auto → endsWith
        contains: null, // Auto → contains

        selected: (layer, expected) => layer.selected === expected[0],
        locked: (layer, expected) => layer.locked === expected[0],
        shy: (layer, expected) => layer.shy === expected[0],
        solo: (layer, expected) => layer.solo === expected[0],
        visible: (layer, expected) => layer.enabled === expected[0],
        guide: (layer, expected) => (layer as any).guideLayer === expected[0],
        adjustment: (layer, expected) => (layer as any).adjustmentLayer === expected[0],
        effects: (layer, expected) => (layer as any).hasEffects === expected[0],
        check: (layer, expected) => (expected[0] as unknown as (layer: AVLayer) => boolean)(layer),
        type: (layer, expected) => {
            const types = expected.map((t) => t.toLowerCase());
            let layerType = false;

            for (const type of types) {
                const keyFunction = type + "Layer";
                if (is[keyFunction as keyof typeof is]) {
                    if ((is as any)[keyFunction](layer)) {
                        layerType = true;
                        break;
                    }
                }
            }
            return layerType;
        },
    });

    layers = (options: LayerFindOptions): (AVLayer | Layer)[] => {
        const sanitized = this.searchFilter.sanitize(options);

        // Normalize options to LayerSearchOptions for layer collection
        let findOptions = options as LayerSearchOptions;

        if (
            typeof options === "string" ||
            options instanceof RegExp ||
            is.layer(options) ||
            options instanceof Array ||
            options instanceof LayerCollection
        ) {
            // If it's a single layer (use is.layer for reliable detection)
            if (is.layer(options)) {
                findOptions = { layers: options };
            }
            // If it's a LayerCollection
            else if (options instanceof LayerCollection) {
                findOptions = { layers: options };
            }
            // If it's an array, determine what type of array it is
            else if (options instanceof Array) {
                if (options.length === 0) {
                    // Empty array - treat as empty layers
                    findOptions = { layers: [] };
                } else if (is.layer(options[0])) {
                    // Array of layers (use is.layer for reliable detection)
                    findOptions = { layers: options as AnyLayer[] };
                } else if (typeof options[0] === "string" || options[0] instanceof RegExp) {
                    // Array of strings or RegExp - treat as name filter
                    findOptions = { name: options as string[] | RegExp[] };
                }
            }
            // Single string or RegExp - treat as name filter
            else if (typeof options === "string" || options instanceof RegExp) {
                findOptions = { name: options };
            } else {
                findOptions = {
                    name: (options as any).name,
                    comps: (options as any).comps,
                    layers: (options as any).layers,
                    startsWith: (options as any).startsWith,
                    endsWith: (options as any).endsWith,
                    contains: (options as any).contains,
                    caseSensitive: (options as any).caseSensitive,
                    visible: (options as any).visible,
                    type: (options as any).type,
                    selected: (options as any).selected,
                    locked: (options as any).locked,
                    shy: (options as any).shy,
                    solo: (options as any).solo,
                    guide: (options as any).guide,
                    adjustment: (options as any).adjustment,
                    effects: (options as any).effects,
                    check: (options as any).check,
                };
            }
        }

        // Collect candidate layers from options
        let candidateLayers = this.__getLayersFromOptions(findOptions);

        // Filter the candidate layers
        // const usedFilters = this.searchFilter.getUsedFilters(sanitized);
        // for (let i = 0; i < usedFilters.length; i++) {
        //     $.writeln("Using filter: " + usedFilters[i]);
        // }
        const results: (AVLayer | Layer)[] = [];
        for (let i = 0; i < candidateLayers.length; i++) {
            const layer = candidateLayers[i];
            if (!is.layer(layer)) continue;

            if (this.searchFilter.filter(layer, sanitized)) {
                results.push(layer);
            }
        }

        return results;
    };

    private __getLayersFromOptions = (options: LayerSearchOptions): (AVLayer | Layer)[] => {
        let layers: (AVLayer | Layer)[] = [];

        if (options.layers) {
            layers.push(...layersToArray(options.layers));
        }
        if (options.comps) {
            layers.push(...layersToArray(options.comps));
        }

        // Solo hacer fallback si NO se especificaron capas ni comps
        if (layers.length === 0 && !options.layers && !options.comps) {
            const active = app.project.activeItem as CompItem;
            if (is.comp(active)) {
                layers.push(...layersToArray(active));
            }
        }

        // Remove duplicates usando is.layer para validación
        for (let i = 0; i < layers.length; i++) {
            const layer = layers[i];
            if (!is.layer(layer)) continue;

            let isDuplicate = false;
            for (let j = 0; j < i; j++) {
                if (layers[j] === layer) {
                    isDuplicate = true;
                    break;
                }
            }

            if (isDuplicate) {
                layers.splice(i, 1);
                i--;
            }
        }

        return layers;
    };
}

export const KT_LayersFind = new __KT_LayersFind();
