import {
    describe,
    it,
    expect,
    runTests,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from "kt-testing-suite-core";

import { KT_AeIs as KT_is } from "../index";

describe("KT_AeIs Mixin Tests", () => {
    it("should have methods from KT_AeProjectCheckers", () => {
        expect(typeof KT_is.comp).toBe("function");
        expect(typeof KT_is.folder).toBe("function");
        expect(typeof KT_is.image).toBe("function");
        expect(typeof KT_is.video).toBe("function");
        expect(typeof KT_is.audio).toBe("function");
    });
    it("should have methods from KT_AeIsLayers", () => {
        expect(typeof KT_is.layer).toBe("function");
        expect(typeof KT_is.textLayer).toBe("function");
    });
});

describe("KT_AeIs Functionality Tests", () => {
    it("Should correctly identify a CompItem", () => {
        const comp = app.project.items.addComp(
            "Test Comp",
            1920,
            1080,
            1,
            10,
            30
        );
        expect(KT_is.item(comp)).toBe(true);
        expect(KT_is.comp(comp)).toBe(true);
        expect(KT_is.folder(comp)).toBe(false);
        comp.remove();
    });
    it("should work with layers", () => {
        const comp = app.project.items.addComp(
            "Layer Test Comp",
            1920,
            1080,
            1,
            10,
            30
        );
        comp.layers.addSolid([1, 0, 0], "Red Solid", 1920, 1080, 1);
        expect(KT_is.layer(comp.layer(1))).toBe(true);
        expect(KT_is.textLayer(comp.layer(1))).toBe(false);
        expect(KT_is.solidLayer(comp.layer(1))).toBe(true);
        comp.remove();
    });
});

runTests();
