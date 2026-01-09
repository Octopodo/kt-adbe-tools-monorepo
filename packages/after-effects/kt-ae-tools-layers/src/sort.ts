import { KT_AeIs as is } from "kt-ae-is-checkers";

class __KT_Layers_Sort {
    byName = (layers: (AVLayer | Layer)[], descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            layers,
            (layer: AVLayer | Layer): string => {
                return layer.name;
            },
            true,
            descending
        );
    };

    byDuration = (layers: (AVLayer | Layer)[], descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            layers,
            (layer: AVLayer | Layer): number => {
                return layer.outPoint - layer.inPoint;
            },
            false,
            descending
        );
    };

    byBoundingBox = (layers: (AVLayer | Layer)[], descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            layers,
            (layer: AVLayer | Layer): number => {
                if (is.layer(layer)) {
                    const width = (layer as any).width || 0;
                    const height = (layer as any).height || 0;
                    return width * height;
                }
                return 0;
            },
            false,
            descending
        );
    };

    byInPoint = (layers: (AVLayer | Layer)[], descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            layers,
            (layer: AVLayer | Layer): number => {
                return layer.inPoint;
            },
            false,
            descending
        );
    };

    byOutPoint = (layers: (AVLayer | Layer)[], descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            layers,
            (layer: AVLayer | Layer): number => {
                return layer.outPoint;
            },
            false,
            descending
        );
    };

    byStartTime = (layers: (AVLayer | Layer)[], descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            layers,
            (layer: AVLayer | Layer): number => {
                return layer.startTime;
            },
            false,
            descending
        );
    };

    private __handleSortInput = (
        layers: (AVLayer | Layer)[],
        criteriaFn: (layer: AVLayer | Layer) => number | string,
        isString: boolean,
        descending: boolean
    ): (AVLayer | Layer)[] => {
        if (!Array.isArray(layers) || layers.length === 0) {
            return [];
        }

        // Filter valid layers
        const validLayers = layers.filter((layer) => is.layer(layer));
        if (validLayers.length === 0) return [];

        // Group by containingComp to handle mixed-comp arrays safely
        const groups: { comp: CompItem; layers: (AVLayer | Layer)[] }[] = [];

        validLayers.forEach((layer) => {
            const comp = layer.containingComp as CompItem;
            if (!comp) return;

            // Find existing group for this comp
            let group: { comp: CompItem; layers: (AVLayer | Layer)[] } | undefined;
            for (let i = 0; i < groups.length; i++) {
                if (groups[i].comp === comp) {
                    group = groups[i];
                    break;
                }
            }

            if (!group) {
                group = { comp: comp, layers: [] };
                groups.push(group);
            }
            group.layers.push(layer);
        });

        // Sort each group and combine results
        const sortedFlat: (AVLayer | Layer)[] = [];
        groups.forEach((group) => {
            const sortedGroup = this.sortLayersArray(group.layers, criteriaFn, isString, descending, group.comp);
            sortedFlat.push(...sortedGroup);
        });

        return sortedFlat;
    };

    private sortLayersArray = (
        layers: (AVLayer | Layer)[],
        criteriaFn: (layer: AVLayer | Layer) => number | string,
        isString: boolean,
        descending: boolean,
        comp: CompItem
    ): (AVLayer | Layer)[] => {
        if (layers.length === 0) return [];

        // If sorting only 1 layer, we can't really "sort" it relative to itself,
        // strictly speaking it's already sorted. However, existing logic might want to move it?
        // Actually earlier logic had: if lengths === 1 return layers.
        // But let's stick to the core logic: if it's 1 layer, return it.
        if (layers.length === 1) return layers;

        // Crear array de pares [layer, index original] para mantener estabilidad
        const indexed: Array<[AVLayer | Layer, number]> = [];
        for (let i = 0; i < layers.length; i++) {
            indexed.push([layers[i], i]);
        }

        // Sort estable: compara criterio, luego index original si son iguales
        const sortedIndexed = indexed.sort((a, b) => {
            const valA = criteriaFn(a[0]);
            const valB = criteriaFn(b[0]);

            let comparison: number;
            if (isString) {
                comparison = String(valA).localeCompare(String(valB));
            } else {
                const numA = valA as number;
                const numB = valB as number;
                comparison = numA - numB;
            }

            // Si valores son iguales, mantén orden original (por index)
            if (comparison === 0) {
                comparison = a[1] - b[1];
            }

            return descending ? -comparison : comparison;
        });

        // Extrae solo las capas (sin índices)
        const sortedLayers: (AVLayer | Layer)[] = [];
        for (let i = 0; i < sortedIndexed.length; i++) {
            sortedLayers.push(sortedIndexed[i][0]);
        }

        // Encuentra el índice más bajo del subset de capas en el timeline
        let minIndex = comp.numLayers + 1;

        // Optimization: checking layer indices from comp object
        for (let i = 0; i < layers.length; i++) {
            const layer = layers[i] as AVLayer;
            // Native AE layer index is 1-based
            if (layer.index < minIndex) {
                minIndex = layer.index;
            }
        }

        // Reorder en timeline: posiciona desde minIndex manteniendo posición relativa
        for (let i = 0; i < sortedLayers.length; i++) {
            const layer = sortedLayers[i] as AVLayer;

            if (i === 0) {
                // Primera capa ordenada: ponerla en la posición minIndex
                const pivotLayer = comp.layer(minIndex);
                if (pivotLayer !== layer) {
                    layer.moveBefore(pivotLayer);
                }
            } else {
                // Resto: moveAfter de la capa anterior ordenada
                (layer as AVLayer).moveAfter(sortedLayers[i - 1] as AVLayer);
            }
        }

        return sortedLayers;
    };
}

const KT_LayersSort = new __KT_Layers_Sort();

export { KT_LayersSort };
