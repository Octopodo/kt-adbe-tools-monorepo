import { KT_Vector2D, KT_Vector3D, KT_Angle, KT_Percent, KT_Unit } from "kt-core";
import { KT_AeIs as is } from "kt-ae-is-checkers";

export class KT_LayerVector extends KT_Vector3D {
    layer: Layer;
    protected propertyName: string;

    constructor(value: number[], layer: Layer, propertyName: string, type: string = "px") {
        const sanitized = KT_LayerVector.sanitize(value, layer, propertyName);
        super(sanitized, type);
        this.layer = layer;
        this.propertyName = propertyName;
    }

    private static sanitize(value: number[], layer: Layer, propertyName: string): number[] {
        if (!layer || !is.layer(layer)) {
            throw new Error("KT_LayerVector::sanitize => Valid Layer is required");
        }
        const maxCount = 3;
        const newValue = [];
        const property = (layer.transform as any)[propertyName];
        const currentValues = property ? property.value : [0, 0, 0];

        for (let i = 0; i < maxCount; i++) {
            let val = value[i];
            if (val === undefined) {
                val = currentValues[i] || 0;
            }
            newValue.push(val);
        }
        return newValue;
    }

    apply(): void {
        const prop = (this.layer.transform as any)[this.propertyName];
        if (prop && prop.setValue) {
            prop.setValue(this.value);
        }
    }
}

export class KT_Position extends KT_LayerVector {
    constructor(value: number[], layer: Layer) {
        super(value, layer, "position", "px");
    }
}

export class KT_Anchor extends KT_LayerVector {
    constructor(value: number[], layer: Layer) {
        super(value, layer, "anchorPoint", "px");
    }
}

export class KT_Scale extends KT_LayerVector {
    constructor(value: number[], layer: Layer) {
        super(value, layer, "scale", "percent");
    }
}

export class KT_Rotation extends KT_LayerVector {
    constructor(value: number | number[], layer: Layer, type: "deg" | "rad" = "deg") {
        const valArray = Array.isArray(value) ? value : [undefined, undefined, value];

        // Compute specialized sanitization for rotation before calling super
        const is3D = (layer as any).threeDLayer;
        const transform = layer.transform as any;
        const current = is3D
            ? [transform.xRotation.value, transform.yRotation.value, transform.zRotation.value]
            : [0, 0, transform.rotation.value];

        const preparedValue = [
            valArray[0] !== undefined ? valArray[0] : current[0],
            valArray[1] !== undefined ? valArray[1] : current[1],
            valArray[2] !== undefined ? valArray[2] : current[2],
        ];

        // We pass "rotation" but it won't be used by parent's sanitize because we pre-sanitized
        super(preparedValue, layer, "rotation", type);
    }

    to(targetType: string, context?: any): KT_Rotation {
        if (this.type === targetType) return this;

        const newValue = this.value.map((v) => {
            const angle = new KT_Angle(v, this.type as any);
            return angle.to(targetType as any).value;
        });

        return new KT_Rotation(newValue, this.layer, targetType as any);
    }

    apply(): void {
        const degUnit = this.to("deg");
        const val = degUnit.value;
        const transform = this.layer.transform as any;
        const is3D = (this.layer as any).threeDLayer;

        if (is3D) {
            transform.xRotation.setValue(val[0]);
            transform.yRotation.setValue(val[1]);
            transform.zRotation.setValue(val[2]);
        } else {
            transform.rotation.setValue(val[2]);
        }
    }
}

export class KT_Opacity extends KT_Percent {
    layer: Layer;
    constructor(value: number, layer: Layer) {
        super(value);
        this.layer = layer;
    }
    apply(): void {
        this.layer.transform.opacity.setValue(this.value);
    }
}
