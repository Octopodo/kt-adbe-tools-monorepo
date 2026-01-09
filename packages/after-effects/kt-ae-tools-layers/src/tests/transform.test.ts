import { describe, it, expect, beforeAll, afterAll } from "kt-testing-suite-core";
import { KT_Units } from "../units/index";

describe("Transform Units Tests", () => {
    let testComp: CompItem;
    let testLayer: AVLayer;

    beforeAll(() => {
        testComp = app.project.items.addComp("Test Comp Transform", 1920, 1080, 1, 10, 24);
        testLayer = testComp.layers.addSolid([1, 1, 1], "Test Layer", 100, 100, 1);
    });

    afterAll(() => {
        if (testComp) testComp.remove();
    });

    describe("Position Unit", () => {
        it("should apply absolute position [x, y, z]", () => {
            const pos = KT_Units.position([500, 600, 10], testLayer);
            pos.apply();
            const val = testLayer.transform.position.value;
            expect(val[0]).toBe(500);
            expect(val[1]).toBe(600);
            expect(val[2]).toBe(10);
        });

        it("should handle partial updates conceptually by passing current values", () => {
            testLayer.transform.position.setValue([100, 100, 0]);
            const current = testLayer.transform.position.value as number[];
            // Updating only Y
            const pos = KT_Units.position([current[0], 200, current[2] || 0], testLayer);
            pos.apply();
            const val = testLayer.transform.position.value;
            expect(val[0]).toBe(100);
            expect(val[1]).toBe(200);
            expect(val[2]).toBe(0);
        });

        it("should support vector arithmetic", () => {
            testLayer.transform.position.setValue([100, 100, 0]);
            const pos1 = KT_Units.position([50, 50, 0], testLayer);
            const pos2 = KT_Units.position([10, -20, 0], testLayer);
            const combined = pos1.add(pos2) as any;
            combined.apply();
            const val = testLayer.transform.position.value;
            expect(val[0]).toBe(60);
            expect(val[1]).toBe(30);
        });
    });

    describe("Scale Unit", () => {
        it("should apply scale as percentages", () => {
            const sca = KT_Units.scale([50, 50, 100], testLayer);
            sca.apply();
            const val = testLayer.transform.scale.value;
            expect(val[0]).toBe(50);
            expect(val[1]).toBe(50);
            expect(val[2]).toBe(100);
        });
    });

    describe("Rotation Unit", () => {
        it("should apply scalar rotation as Z-rotation for 2D layer", () => {
            testLayer.threeDLayer = false;
            const rot = KT_Units.rotation(45, testLayer);
            rot.apply();
            expect(testLayer.transform.rotation.value).toBe(45);
        });

        it("should apply degrees even if initialized with radians", () => {
            testLayer.threeDLayer = false;
            const radValue = Math.PI / 4; // 45 deg
            const rot = KT_Units.rotation(radValue, testLayer, "rad");
            rot.apply();
            const diff = Math.abs(testLayer.transform.rotation.value - 45);
            expect(diff < 0.001).toBe(true);
        });

        it("should apply vector rotation for 3D layer", () => {
            testLayer.threeDLayer = true;
            const rot = KT_Units.rotation([10, 20, 30], testLayer);
            rot.apply();
            expect(testLayer.transform.xRotation.value).toBe(10);
            expect(testLayer.transform.yRotation.value).toBe(20);
            expect(testLayer.transform.zRotation.value).toBe(30);
        });

        it("should handle partial 3D rotation updates", () => {
            testLayer.threeDLayer = true;
            testLayer.transform.xRotation.setValue(0);
            testLayer.transform.yRotation.setValue(0);
            testLayer.transform.zRotation.setValue(0);

            // Updating only X
            const rot = KT_Units.rotation([15, 0, 0], testLayer);
            rot.apply();
            expect(testLayer.transform.xRotation.value).toBe(15);
            expect(testLayer.transform.yRotation.value).toBe(0);
            expect(testLayer.transform.zRotation.value).toBe(0);
        });
    });

    describe("Opacity Unit", () => {
        it("should apply opacity", () => {
            const op = KT_Units.opacity(75, testLayer);
            op.apply();
            expect(testLayer.transform.opacity.value).toBe(75);
        });
    });
});
