export class KT_AeIsLayers {
    layer = (item: any): item is Layer => {
        return item !== null && item && item.nullLayer !== undefined;
    };

    layerCollection = (item: any): item is LayerCollection => {
        return item instanceof LayerCollection;
    };

    textLayer = (item: any): item is TextLayer => {
        return item instanceof TextLayer;
    };

    cameraLayer = (item: any): item is CameraLayer => {
        return item instanceof CameraLayer;
    };

    lightLayer = (item: any): item is LightLayer => {
        return item instanceof LightLayer;
    };

    avLayer = (item: any): item is AVLayer => {
        return item instanceof AVLayer;
    };

    solidLayer = (item: any): item is AVLayer => {
        return (
            item instanceof AVLayer &&
            item.source.mainSource instanceof SolidSource
        );
    };

    nullLayer = (item: any): item is AVLayer => {
        return item instanceof AVLayer && item.nullLayer === true;
    };

    shapeLayer = (item: any): item is AVLayer => {
        return item instanceof ShapeLayer;
    };

    adjustmentLayer = (item: any): item is AVLayer => {
        return item instanceof AVLayer && item.adjustmentLayer === true;
    };

    compLayer = (item: any): item is AVLayer => {
        return item.source instanceof CompItem;
    };

    audioLayer = (item: any): item is AVLayer => {
        return (
            item instanceof AVLayer &&
            item.source instanceof FootageItem &&
            item.source.hasAudio === true &&
            item.source.hasVideo === false
        );
    };
}
