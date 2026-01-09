export * from "./core";
export * from "./transform";

import { KT_CoreUnits } from "./core";
import { KT_Position, KT_Anchor, KT_Scale, KT_Rotation, KT_Opacity } from "./transform";

export const KT_Units = {
    ...KT_CoreUnits,
    position: (value: number[], layer: Layer) => new KT_Position(value, layer),
    anchor: (value: number[], layer: Layer) => new KT_Anchor(value, layer),
    scale: (value: number[], layer: Layer) => new KT_Scale(value, layer),
    rotation: (value: number | number[], layer: Layer, type: "deg" | "rad" = "deg") =>
        new KT_Rotation(value, layer, type),
    opacity: (value: number, layer: Layer) => new KT_Opacity(value, layer),
};
