import { KT_Unit, KT_Scalar, KT_Seconds, KT_Frames, KT_Percent, KT_Angle } from "kt-core";

/**
 * AE-specific context resolver for units
 */
export class AEContextResolver {
    static resolveFPS(context?: any): number {
        if (typeof context === "number") return context;
        if (context && context.frameRate) return context.frameRate;
        if (context && context.containingComp && context.containingComp.frameRate) {
            return context.containingComp.frameRate;
        }
        // Fallback or throw
        return 24;
    }

    static resolveSize(context?: any): number | undefined {
        if (typeof context === "number") return context;
        if (context && context.width) return context.width;
        if (context && context.source && context.source.width) {
            return context.source.width;
        }
        return undefined;
    }
}

// Factory functions for easy creation
export const pixel = (val: number) => new KT_Scalar(val, "px");
export const percent = (val: number) => new KT_Percent(val);
export const second = (val: number) => new KT_Seconds(val);
export const frame = (val: number) => new KT_Frames(val);
export const degree = (val: number) => KT_Angle.deg(val);

export const KT_CoreUnits = {
    pixel,
    percent,
    second,
    frame,
    degree,
};
