import { KT_AeProjectCheckers } from "./project";

export class __KT_AeIsCheckers extends KT_AeProjectCheckers {
    private name = "KtAeIsCheckers";
    private version = "1.0.0";
    constructor() {
        super();
        $.writeln("KtAeIsCheckers constructor");
    }
}

export const KT_AeIs = new __KT_AeIsCheckers();
