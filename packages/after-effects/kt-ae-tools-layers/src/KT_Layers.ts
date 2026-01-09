import { KT_LayersAdd } from "./add";
import { KT_LayersMove } from "./move";
import { KT_LayersEffects } from "./effects";
import { KT_LayersFind } from "./find";
import { KT_LayersKeys } from "./keys";
import { KT_LayersOffset } from "./offset";
import { KT_LayersSort } from "./sort";
import { KT_LayersTime } from "./time";
import { KT_Units } from "./units/index";

export class __KT_Layers {
    add = KT_LayersAdd;
    move = KT_LayersMove;
    effects = KT_LayersEffects;
    find = KT_LayersFind;
    keys = KT_LayersKeys;
    offset = KT_LayersOffset;
    sort = KT_LayersSort;
    time = KT_LayersTime;
    units = KT_Units;

    private name = "KtAeLayers";
    private version = "1.0.0";
    constructor() {
        $.writeln("KtAeLayers constructor");
    }
}

export const KT_Layers = new __KT_Layers();
