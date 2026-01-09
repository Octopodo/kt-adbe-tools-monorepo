import { KT_AeIs as is } from "kt-ae-is-checkers";

export function layerCollectionToArray(collection: LayerCollection): (AVLayer | Layer)[] {
    const layers: (AVLayer | Layer)[] = [];
    for (let i = 1; i <= collection.length; i++) {
        const layer = collection[i];
        if (is.layer(layer)) {
            layers.push(layer);
        }
    }
    return layers;
}

export function layersToArray(
    layersOrComp: AVLayer | AVLayer[] | CompItem | CompItem[] | LayerCollection | Layer | Layer[],
    noDuplicates: boolean = true
): (AVLayer | Layer)[] {
    let layers: (AVLayer | Layer)[] = [];

    if (is.layer(layersOrComp)) {
        layers.push(layersOrComp);
    } else if (layersOrComp instanceof LayerCollection) {
        layers = layerCollectionToArray(layersOrComp);
    } else if (layersOrComp instanceof Array) {
        for (let i = 0; i < layersOrComp.length; i++) {
            const item = layersOrComp[i];
            if (is.layer(item)) {
                layers.push(item);
            } else if (item instanceof CompItem) {
                layers.push(...layerCollectionToArray(item.layers));
            }
        }
    } else if (layersOrComp instanceof CompItem) {
        layers = layerCollectionToArray(layersOrComp.layers);
    }
    return layers;
}

export function getLayersFromOptions(options: any, noDuplicates: boolean = true): (AVLayer | Layer)[] {
    let layers: (AVLayer | Layer)[] = [];
    if (is.layer(options)) {
        layers.push(options);
        return layers;
    }
    if (options instanceof Array) {
        options.forEach((item: any) => {
            if (is.layer(item)) {
                layers.push(item);
            }
        });
    }
    if (options.layers) {
        layers.push(...layersToArray(options.layers));
    }
    if (options.comps) {
        layers.push(...layersToArray(options.comps));
    }

    if (layers.length === 0) {
        const active = app.project.activeItem as CompItem;
        if (is.comp(active)) {
            layers.push(...layersToArray(active));
        }
    }
    if (noDuplicates) {
        const uniqueLayers: (AVLayer | Layer)[] = [];
        layers.forEach((layer) => {
            if (uniqueLayers.indexOf(layer) === -1) {
                uniqueLayers.push(layer);
            }
        });
        layers = uniqueLayers;
    }
    return layers;
}
