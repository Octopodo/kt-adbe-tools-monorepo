import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from "kt-testing-suite-core";
import { KT_Layers } from "../KT_Layers";

describe("KT_Layers.find Tests", () => {
    let testComp: CompItem;
    let testLayers: AVLayer[] = [];
    let solidsFolder: FolderItem;
    let startTime: number;
    let endTime: number;
    beforeAll(() => {
        // Create test composition
        testComp = app.project.items.addComp("Test Comp Find", 1920, 1080, 1, 10, 30);
        testComp.openInViewer();

        // Create test layers with different properties
        const layerWithPrefix = testComp.layers.addSolid([1, 0, 0], "Red Solid", 100, 100, 1);
        layerWithPrefix.name = "Layer_Red_01";
        testLayers.push(layerWithPrefix as AVLayer);

        const anotherLayerWithPrefix = testComp.layers.addSolid([0, 1, 0], "Green Solid", 100, 100, 1);
        anotherLayerWithPrefix.name = "Layer_Green_02";
        testLayers.push(anotherLayerWithPrefix as AVLayer);

        const layerWithDifferentPrefix = testComp.layers.addSolid([0, 0, 1], "Blue Solid", 100, 100, 1);
        layerWithDifferentPrefix.name = "Prefix_Blue_03";
        testLayers.push(layerWithDifferentPrefix as AVLayer);

        const layerWithSuffix = testComp.layers.addSolid([1, 1, 0], "Yellow Solid", 100, 100, 1);
        layerWithSuffix.name = "Test_Yellow_Suffix";
        testLayers.push(layerWithSuffix as AVLayer);

        const selectedAndLockedLayer = testComp.layers.addSolid([1, 0, 1], "Magenta Solid", 100, 100, 1);
        selectedAndLockedLayer.name = "Special_Layer";
        // selectedAndLockedLayer.selected = true;
        selectedAndLockedLayer.locked = true;
        testLayers.push(selectedAndLockedLayer as AVLayer);

        const shyLayer = testComp.layers.addSolid([0, 1, 1], "Cyan Solid", 100, 100, 1);
        shyLayer.name = "Another_Layer";
        shyLayer.shy = true;
        testLayers.push(shyLayer as AVLayer);

        const multiPropertyLayer = testComp.layers.addSolid([0.2, 0.2, 0.2], "DarkGray Solid", 100, 100, 1);
        multiPropertyLayer.name = "Multi_Property_Layer";
        multiPropertyLayer.shy = true;
        multiPropertyLayer.locked = true;
        multiPropertyLayer.enabled = false;
        testLayers.push(multiPropertyLayer as AVLayer);

        const selectedLayer = testComp.layers.addSolid([0.5, 0.5, 0.5], "Gray Solid", 100, 100, 1);
        selectedLayer.name = "Selected_Only_Layer";
        selectedLayer.selected = true;
        testLayers.push(selectedLayer as AVLayer);

        solidsFolder = selectedLayer.source.parentFolder;
    });

    afterAll(() => {
        // Clean up test composition
        if (testComp) {
            testComp.remove();
            if (solidsFolder) {
                solidsFolder.remove();
            }
        }
    });
    beforeEach(() => {
        startTime = Date.now();
    });
    afterEach(() => {
        endTime = Date.now();
        $.writeln(`    ⏰Test took ${endTime - startTime}ms`);
    });

    describe("Basic layer search", () => {
        it("should find layers by exact name", () => {
            const result = KT_Layers.find.layers({
                name: "Layer_Red_01",
                comps: testComp,
            });
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Layer_Red_01");
        });

        it("should find layers by single name string", () => {
            const result = KT_Layers.find.layers("Layer_Green_02");
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Layer_Green_02");
        });

        it("should find layers by multiple name strings", () => {
            const result = KT_Layers.find.layers(["Layer_Red_01", "Prefix_Blue_03"]);
            expect(result.length).toBe(2);
        });
        it("should find layers by name array", () => {
            const result = KT_Layers.find.layers({
                name: ["Layer_Red_01", "Layer_Green_02"],
                comps: testComp,
            });
            expect(result.length).toBe(2);
        });

        it("should find layers by name regex", () => {
            const result = KT_Layers.find.layers({
                name: /Layer_/,
                comps: testComp,
            });
            expect(result.length).toBe(2);
        });

        it("should return all layers when no filters provided", () => {
            const result = KT_Layers.find.layers({
                comps: testComp,
            });
            expect(result.length).toBe(8);
        });
    });

    describe("String matching modes", () => {
        it("should find layers that start with prefix", () => {
            const result = KT_Layers.find.layers({
                startsWith: "Layer_",
                comps: testComp,
            });
            expect(result.length).toBe(2);
        });

        it("should find layers that end with suffix", () => {
            const result = KT_Layers.find.layers({
                endsWith: "_Suffix",
                comps: testComp,
            });
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Test_Yellow_Suffix");
        });

        it("should find layers containing substring", () => {
            const result = KT_Layers.find.layers({
                contains: "Blue",
                comps: testComp,
            });
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Prefix_Blue_03");
        });

        it("should handle multiple startsWith values", () => {
            const result = KT_Layers.find.layers({
                startsWith: ["Layer_", "Prefix_"],
                comps: testComp,
            });
            expect(result.length).toBe(3);
        });
    });

    describe("Boolean property filters", () => {
        it("should find selected layers", () => {
            const result = KT_Layers.find.layers({
                selected: true,
                comps: testComp,
            });
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Selected_Only_Layer");
        });

        it("should find locked layers", () => {
            const result = KT_Layers.find.layers({
                locked: true,
                comps: testComp,
            });
            expect(result.length).toBe(2);
            for (const layer of result) {
                expect(layer.locked).toBe(true);
            }
            expect(result[0].name).toBe("Multi_Property_Layer");
            expect(result[1].name).toBe("Special_Layer");
        });

        it("should find shy layers", () => {
            const result = KT_Layers.find.layers({
                shy: true,
                comps: testComp,
            });
            expect(result.length).toBe(2);
            expect(result[0].name).toBe("Multi_Property_Layer");
            expect(result[1].name).toBe("Another_Layer");
        });

        it("should find non-selected layers", () => {
            const result = KT_Layers.find.layers({
                selected: false,
                comps: testComp,
            });
            expect(result.length).toBe(7);
        });
    });

    describe("Combined filters", () => {
        it("should apply multiple filters with AND logic", () => {
            const result = KT_Layers.find.layers({
                name: "Special_Layer",
                locked: true,
                comps: testComp,
            });
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Special_Layer");
        });

        it("should combine name and property filters", () => {
            const result = KT_Layers.find.layers({
                contains: "Layer",
                shy: true,
                visible: false,
                comps: testComp,
            });
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Multi_Property_Layer");
        });

        it("should return empty array when no layers match all filters", () => {
            const result = KT_Layers.find.layers({
                name: "NonExistent",
                selected: true,
                comps: testComp,
            });
            expect(result.length).toBe(0);
        });
    });

    describe("Custom check function", () => {
        it("should filter using custom check function", () => {
            const result = KT_Layers.find.layers({
                check: (layer: AVLayer) => {
                    return layer.name.indexOf("x") > 0;
                },
                comps: testComp,
            });
            expect(result.length).toBe(2);
        });

        it("should combine custom check with other filters", () => {
            const result = KT_Layers.find.layers({
                startsWith: "Layer_",
                check: (layer: AVLayer) => {
                    return layer.name.indexOf("Red") > 0 || layer.name.indexOf("Green") > 0;
                },
                comps: testComp,
            });
            expect(result.length).toBe(2);
        });
    });

    describe("Multiple compositions", () => {
        let testComp2: CompItem;

        beforeAll(() => {
            testComp2 = app.project.items.addComp("Test Comp 2", 1920, 1080, 1, 10, 30);
            const layerInSecondComp = testComp2.layers.addSolid([1, 1, 1], "White Solid", 100, 100, 1);
            layerInSecondComp.name = "Layer_White";
        });

        afterAll(() => {
            if (testComp2) {
                testComp2.remove();
            }
        });

        it("should search across multiple compositions", () => {
            const result = KT_Layers.find.layers({
                startsWith: "Layer_",
                comps: [testComp, testComp2],
            });
            expect(result.length).toBe(3);
        });
    });

    describe("Edge cases", () => {
        it("should handle empty composition", () => {
            const emptyComp = app.project.items.addComp("Empty Comp", 1920, 1080, 1, 10, 30);
            const result = KT_Layers.find.layers({
                name: "Any",
                comps: emptyComp,
            });
            expect(result.length).toBe(0);
            emptyComp.remove();
        });

        it("should use active comp when no comp specified", () => {
            testComp.openInViewer();
            const result = KT_Layers.find.layers({
                startsWith: "Layer_",
            });
            expect(result.length).toBeGreaterThan(0);
        });

        it("should handle regex with special characters", () => {
            const result = KT_Layers.find.layers({
                name: /Layer_\w+_\d+/,
                comps: testComp,
            });
            expect(result.length).toBe(2);
        });

        it("should return empty array for invalid comp array", () => {
            const result = KT_Layers.find.layers({
                name: "Any",
                comps: [] as CompItem[],
            });
            expect(result.length).toBe(0);
        });
    });

    describe("Pasing layers directly", () => {
        it("should find layers when passing layers directly", () => {
            const result = KT_Layers.find.layers({
                name: "Layer_Red_01",
                layers: testLayers,
            });
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Layer_Red_01");
        });
        it("should find layers when passing single layer directly", () => {
            const result = KT_Layers.find.layers({
                name: "Layer_Green_02",
                layers: testLayers[1],
            });
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Layer_Green_02");
        });
        it("should find layers when passing array of layers and comps", () => {
            const secondComp = testComp.duplicate();
            secondComp.name = "Second Comp for Layer Direct Test";
            const result = KT_Layers.find.layers({
                name: /Layer/,
                startsWith: "s",
                caseSensitive: false,
                layers: [testLayers[0], testLayers[2]],
                comps: [testComp, secondComp],
            });
            expect(result.length).toBe(4);
            secondComp.remove();
        });

        it("should pass wtih layerCollection", () => {
            const layerCollection = testComp.layers;
            const result = KT_Layers.find.layers({
                endsWith: "03",
                layers: layerCollection,
            });
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Prefix_Blue_03");
        });
    });
});
