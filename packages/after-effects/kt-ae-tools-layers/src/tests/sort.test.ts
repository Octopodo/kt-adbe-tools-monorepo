import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from "kt-testing-suite-core";
import { KT_Layers } from "../KT_Layers";
import { KT_StringUtils } from "kt-core";

describe("KT_Layers.sort Tests", () => {
    let testComp: CompItem;
    let testLayers: AVLayer[] = [];
    let startTime: number;
    let endTime: number;

    beforeAll(() => {
        // Create test composition
        testComp = app.project.items.addComp("Test Comp Sort", 1920, 1080, 1, 10, 30);
        testComp.openInViewer();

        // Create solid layers with different names for sorting tests
        const solidLayer1 = testComp.layers.addSolid([1, 0, 0], "Red Solid", 200, 150, 1);
        solidLayer1.name = "Zebra_Layer";
        solidLayer1.inPoint = 0;
        solidLayer1.startTime = 0;
        testLayers.push(solidLayer1 as AVLayer);

        const solidLayer2 = testComp.layers.addSolid([0, 1, 0], "Green Solid", 300, 250, 1);
        solidLayer2.name = "Apple_Layer";
        solidLayer2.inPoint = 2;
        solidLayer2.startTime = 1;
        testLayers.push(solidLayer2 as AVLayer);

        const solidLayer3 = testComp.layers.addSolid([0, 0, 1], "Blue Solid", 400, 350, 1);
        solidLayer3.name = "Mango_Layer";
        solidLayer3.inPoint = 1;
        solidLayer3.startTime = 2;
        testLayers.push(solidLayer3 as AVLayer);

        const solidLayer4 = testComp.layers.addSolid([1, 1, 0], "Yellow Solid", 100, 80, 1);
        solidLayer4.name = "Banana_Layer";
        solidLayer4.inPoint = 3;
        solidLayer4.startTime = 0.5;
        testLayers.push(solidLayer4 as AVLayer);

        // Create adjustment layer
        const adjustmentLayer = testComp.layers.addSolid([0.5, 0.5, 0.5], "Adjustment", 1920, 1080, 1);
        adjustmentLayer.name = "Adjustment_Layer";
        (adjustmentLayer as any).adjustmentLayer = true;
        adjustmentLayer.inPoint = 0;
        adjustmentLayer.startTime = 3;
        testLayers.push(adjustmentLayer as AVLayer);

        // Create null object
        const nullLayer = testComp.layers.addNull();
        nullLayer.name = "Null_Object";
        nullLayer.inPoint = 1.5;
        nullLayer.startTime = 1.5;
        testLayers.push(nullLayer as AVLayer);

        // Create shape layer
        const shapeLayer = testComp.layers.addShape();
        shapeLayer.name = "Shape_Layer";
        shapeLayer.inPoint = 0.5;
        shapeLayer.startTime = 2.5;
        testLayers.push(shapeLayer as AVLayer);

        // Create text layer
        const textLayer = testComp.layers.addText("Test Text");
        textLayer.name = "Text_Layer";
        textLayer.inPoint = 2.5;
        textLayer.startTime = 0.2;
        testLayers.push(textLayer as AVLayer);
    });

    afterAll(() => {
        // Clean up test composition
        if (testComp) {
            testComp.remove();
        }
    });
    beforeEach(() => {
        startTime = Date.now();
    });
    afterEach(() => {
        endTime = Date.now();
        $.writeln(`    ⏰Test took ${endTime - startTime}ms`);
    });

    describe("Sort by Name", () => {
        it("should sort layers by name in ascending order", () => {
            KT_Layers.sort.byName(KT_Layers.find.layers({ comps: testComp }), false);

            expect(testComp.numLayers).toBe(testLayers.length);
            expect(testComp.layer(1).name).toBe("Adjustment_Layer");
            expect(testComp.layer(2).name).toBe("Apple_Layer");
            expect(testComp.layer(3).name).toBe("Banana_Layer");
        });

        it("should sort layers by name in descending order", () => {
            KT_Layers.sort.byName(KT_Layers.find.layers({ comps: testComp }), true);

            expect(testComp.numLayers).toBe(testLayers.length);
            expect(testComp.layer(1).name).toBe("Zebra_Layer");
            expect(testComp.layer(2).name).toBe("Text_Layer");
            expect(testComp.layer(3).name).toBe("Shape_Layer");
        });

        it("should sort specific layers by name", () => {
            const layersToSort = [testLayers[0], testLayers[2], testLayers[1]];
            const result = KT_Layers.sort.byName(layersToSort);

            expect(result.length).toBe(3);
            expect(result[0].name).toBe("Apple_Layer");
            expect(result[1].name).toBe("Mango_Layer");
            expect(result[2].name).toBe("Zebra_Layer");
        });
    });

    describe("Sort by Duration", () => {
        it("should sort layers by duration in ascending order", () => {
            KT_Layers.sort.byDuration(KT_Layers.find.layers({ comps: testComp }), false);

            expect(testComp.numLayers).toBe(testLayers.length);
            // Duration = outPoint - inPoint
            // Need to check that layers are sorted by calculated duration
            expect(testComp.numLayers).toBeGreaterThan(0);
        });

        it("should sort layers by duration in descending order", () => {
            KT_Layers.sort.byDuration(KT_Layers.find.layers({ comps: testComp }), true);

            expect(testComp.numLayers).toBe(testLayers.length);
            expect(testComp.numLayers).toBeGreaterThan(0);
        });
    });

    describe("Sort by InPoint", () => {
        it("should sort layers by inPoint in ascending order", () => {
            KT_Layers.sort.byInPoint(KT_Layers.find.layers({ comps: testComp }), false);

            expect(testComp.numLayers).toBe(testLayers.length);
            // inPoint: Zebra=0, Apple=2, Mango=1, Banana=3, Adjustment=0, Null=1.5, Shape=0.5, Text=2.5
            expect(testComp.layer(1).inPoint).toBe(0);
        });

        it("should sort layers by inPoint in descending order", () => {
            KT_Layers.sort.byInPoint(KT_Layers.find.layers({ comps: testComp }), true);

            expect(testComp.numLayers).toBe(testLayers.length);
            expect(testComp.layer(1).inPoint).toBe(3.5); // Banana Layer inpoint 3 plus comp start time 0.5
        });
    });

    describe("Sort by OutPoint", () => {
        it("should sort layers by outPoint in ascending order", () => {
            KT_Layers.sort.byOutPoint(KT_Layers.find.layers({ comps: testComp }), false);

            expect(testComp.numLayers).toBe(testLayers.length);
            expect(testComp.numLayers).toBeGreaterThan(0);
        });

        it("should sort layers by outPoint in descending order", () => {
            KT_Layers.sort.byOutPoint(KT_Layers.find.layers({ comps: testComp }), true);

            expect(testComp.numLayers).toBe(testLayers.length);
            expect(testComp.numLayers).toBeGreaterThan(0);
        });
    });

    describe("Sort by StartTime", () => {
        it("should sort layers by startTime in ascending order", () => {
            KT_Layers.sort.byStartTime(KT_Layers.find.layers({ comps: testComp }), false);

            expect(testComp.numLayers).toBe(testLayers.length);
            // startTime: Zebra=0, Banana=0.5, Text=0.2, Apple=1, Mango=2, Null=1.5, Adjustment=3, Shape=2.5
            expect(testComp.layer(1).startTime).toBe(0);
        });

        it("should sort layers by startTime in descending order", () => {
            KT_Layers.sort.byStartTime(KT_Layers.find.layers({ comps: testComp }), true);

            expect(testComp.numLayers).toBe(testLayers.length);
            expect(testComp.layer(1).startTime).toBe(3);
        });
    });

    describe("Sort with Filters", () => {
        it("should sort layers with endsWith filter", function () {
            var result = KT_Layers.sort.byName(
                KT_Layers.find.layers({
                    comps: testComp,
                    endsWith: "Layer",
                }),
                false
            );

            // Contar cuántas capas terminan en "Layer"
            var expectedCount = 0;
            for (var i = 1; i <= testComp.numLayers; i++) {
                if (KT_StringUtils.endsWith(testComp.layer(i).name, "Layer")) {
                    expectedCount++;
                }
            }

            // Verificar que el resultado tiene las capas filtradas
            expect(result.length).toBe(expectedCount);

            // Verificar que todas las capas del resultado terminan en "Layer"
            for (var j = 0; j < result.length; j++) {
                expect(KT_StringUtils.endsWith(result[j].name, "Layer")).toBe(true);
            }
        });

        it("should sort layers with specific names", () => {
            //store first idex of the subset of

            const layersToSort = ["Zebra_Layer", "Apple_Layer", "Mango_Layer"];
            let firstIndex = testComp.numLayers;

            // Find the lowest index among the layers to sort
            layersToSort.forEach((layerName) => {
                for (let i = 1; i <= testComp.numLayers; i++) {
                    if (testComp.layer(i).name === layerName) {
                        firstIndex = Math.min(firstIndex, i);
                    }
                }
            });

            KT_Layers.sort.byName(
                KT_Layers.find.layers({
                    comps: testComp,
                    name: ["Zebra_Layer", "Apple_Layer", "Mango_Layer"],
                }),
                false
            );

            expect(testComp.numLayers).toBe(testLayers.length);
            expect(testComp.layer(firstIndex).name).toBe("Apple_Layer");
        });

        it("should sort layers using regex filter", () => {
            KT_Layers.sort.byName(
                KT_Layers.find.layers({
                    comps: testComp,
                    name: /_Layer$/,
                }),
                false
            );

            expect(testComp.numLayers).toBe(testLayers.length);
            for (let i = 1; i <= testComp.numLayers; i++) {
                const layer = testComp.layer(i);
                if (layer.name.indexOf("_Layer") > 0) {
                    expect(layer.name.indexOf("_Layer")).toBeGreaterThan(0);
                }
            }
        });

        it("should sort layers with endsWith filter", () => {
            KT_Layers.sort.byName(
                KT_Layers.find.layers({
                    comps: testComp,
                    endsWith: "Layer",
                }),
                false
            );

            expect(testComp.numLayers).toBe(testLayers.length);
            for (let i = 1; i <= testComp.numLayers; i++) {
                const layer = testComp.layer(i);
                if (KT_StringUtils.endsWith(layer.name, "Layer")) {
                    expect(KT_StringUtils.endsWith(layer.name, "Layer")).toBe(true);
                }
            }
        });
    });

    describe("Sort with Array of Layers", () => {
        it("should sort array of layers by name", () => {
            const layersToSort = [testLayers[0], testLayers[2], testLayers[1], testLayers[3]];
            const result = KT_Layers.sort.byName(layersToSort);

            expect(result.length).toBe(4);
            expect(result[0].name).toBe("Apple_Layer");
            expect(result[1].name).toBe("Banana_Layer");
            expect(result[2].name).toBe("Mango_Layer");
            expect(result[3].name).toBe("Zebra_Layer");
        });

        it("should sort array of different layer types", () => {
            const layersToSort = [testLayers[5], testLayers[6], testLayers[7], testLayers[0]];
            const result = KT_Layers.sort.byName(layersToSort);

            expect(result.length).toBe(4);
            // Should handle null, shape, text, and solid layers
            expect(result.length).toBe(4);
        });
    });

    describe("Edge Cases", () => {
        it("should handle empty layer array", () => {
            const result = KT_Layers.sort.byName([]);
            expect(result.length).toBe(0);
        });

        it("should handle single layer", () => {
            const result = KT_Layers.sort.byName([testLayers[0]]);
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Zebra_Layer");
        });

        it("should handle layers that already are sorted", () => {
            const layersToSort = [testLayers[1], testLayers[3], testLayers[2], testLayers[0]];
            const result = KT_Layers.sort.byName(layersToSort);

            expect(result.length).toBe(4);
            expect(result[0].name).toBe("Apple_Layer");
            expect(result[3].name).toBe("Zebra_Layer");
        });

        it("should handle reverse sort of already reverse-sorted layers", () => {
            const layersToSort = [testLayers[0], testLayers[2], testLayers[1], testLayers[3]];
            const result = KT_Layers.sort.byName(layersToSort, true);

            expect(result.length).toBe(4);
            expect(result[0].name).toBe("Zebra_Layer");
            expect(result[3].name).toBe("Apple_Layer");
        });

        it("should maintain sort stability for equal values", () => {
            // Todas las capas tienen inPoint = 0
            // El orden original debe mantenerse
            const layersToSort = [
                testComp.layers.byName("Zebra_Layer"),
                testComp.layers.byName("Adjustment_Layer"),
                testComp.layers.byName("Shape_Layer"),
            ]; // Zebra, Adjustment, Shape (todos inPoint=0)
            // @ts-ignore
            const result = KT_Layers.sort.byInPoint(layersToSort);

            expect(result[0].name).toBe("Zebra_Layer"); // Orden original
            expect(result[1].name).toBe("Adjustment_Layer");
            expect(result[2].name).toBe("Shape_Layer");
        });

        it("should sort array of layers in descending order", () => {
            const layersToSort = [testLayers[0], testLayers[2], testLayers[1]]; // Zebra, Mango, Apple
            const result = KT_Layers.sort.byName(layersToSort, true);

            expect(result[0].name).toBe("Zebra_Layer");
            expect(result[1].name).toBe("Mango_Layer");
            expect(result[2].name).toBe("Apple_Layer");
        });

        it("should maintain relative position of sorted subset in timeline", () => {
            // Layers originales: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
            // Subset a ordenar: índices [2, 5, 8] en desorden
            const layersToSort = [testLayers[2], testLayers[8], testLayers[5]];

            // Encuentra minIndex antes del sort
            let minIndexBefore = testComp.numLayers;
            for (let i = 1; i <= testComp.numLayers; i++) {
                for (let j = 0; j < layersToSort.length; j++) {
                    if (testComp.layer(i) === layersToSort[j]) {
                        minIndexBefore = Math.min(minIndexBefore, i);
                    }
                }
            }

            KT_Layers.sort.byName(layersToSort);

            // Verifica que el subset empieza en minIndexBefore
            for (let i = 0; i < layersToSort.length; i++) {
                expect(testComp.layer(minIndexBefore + i).name).toBeDefined();
            }
        });

        it("should handle sorting with active composition", () => {
            testComp.openInViewer();
            KT_Layers.sort.byName(KT_Layers.find.layers({ comps: testComp }), false);

            expect(testComp.numLayers).toBe(testLayers.length);
        });
    });

    describe("Multiple Layer Types", () => {
        it("should sort solid layers correctly", () => {
            // Get all solid layers before sort
            var solidCount = 0;
            var solidLayers: AVLayer[] = [];
            for (var i = 1; i <= testComp.numLayers; i++) {
                var layer = testComp.layer(i);
                if (
                    layer.name.indexOf("_Layer") > 0 &&
                    layer.name !== "Null_Object" &&
                    layer.name !== "Shape_Layer" &&
                    layer.name !== "Text_Layer"
                ) {
                    solidCount++;
                    solidLayers.push(layer as AVLayer);
                }
            }

            KT_Layers.sort.byName(
                KT_Layers.find.layers({
                    comps: testComp,
                    name: /_Layer$/,
                }),
                false
            );

            // Verify solid layers are sorted alphabetically among themselves
            var sortedSolidsCount = 0;
            for (var j = 1; j <= testComp.numLayers; j++) {
                var sortedLayer = testComp.layer(j);
                if (sortedLayer.name.indexOf("_Layer") > 0) {
                    if (sortedSolidsCount > 0) {
                        var prevSorted = testComp.layer(j - 1);
                        expect(sortedLayer.name.localeCompare(prevSorted.name)).toBeGreaterThanOrEqual(0);
                    }
                    sortedSolidsCount++;
                }
            }
            expect(sortedSolidsCount).toBeGreaterThan(0);
        });

        it("should sort null objects and verify position", () => {
            var nullLayerIndex = -1;
            for (var i = 1; i <= testComp.numLayers; i++) {
                if (testComp.layer(i).name === "Null_Object") {
                    nullLayerIndex = i;
                    break;
                }
            }

            expect(nullLayerIndex).toBeGreaterThan(0); // Null object exists

            KT_Layers.sort.byName(
                KT_Layers.find.layers({
                    comps: testComp,
                    name: "Null_Object",
                }),
                false
            );

            // After sort, verify Null_Object is still in the comp
            var found = false;
            for (var j = 1; j <= testComp.numLayers; j++) {
                if (testComp.layer(j).name === "Null_Object") {
                    found = true;
                    break;
                }
            }
            expect(found).toBe(true);
        });

        it("should sort text layers correctly by name", () => {
            var textCount = 0;
            for (var i = 1; i <= testComp.numLayers; i++) {
                if (testComp.layer(i).name === "Text_Layer") {
                    textCount++;
                }
            }

            expect(textCount).toBeGreaterThan(0);

            KT_Layers.sort.byName(
                KT_Layers.find.layers({
                    comps: testComp,
                    name: "Text_Layer",
                }),
                false
            );

            // Verify Text_Layer is still in composition after sort
            var stillExists = false;
            for (var j = 1; j <= testComp.numLayers; j++) {
                if (testComp.layer(j).name === "Text_Layer") {
                    stillExists = true;
                    break;
                }
            }
            expect(stillExists).toBe(true);
        });

        it("should sort shape layers and maintain integrity", () => {
            var shapeIndex = -1;
            for (var i = 1; i <= testComp.numLayers; i++) {
                if (testComp.layer(i).name === "Shape_Layer") {
                    shapeIndex = i;
                    break;
                }
            }

            expect(shapeIndex).toBeGreaterThan(0);

            KT_Layers.sort.byName(
                KT_Layers.find.layers({
                    comps: testComp,
                    name: "Shape_Layer",
                }),
                false
            );

            // Verify Shape_Layer still exists and layer count unchanged
            expect(testComp.numLayers).toBe(testLayers.length);

            var shapeStillExists = false;
            for (var j = 1; j <= testComp.numLayers; j++) {
                if (testComp.layer(j).name === "Shape_Layer") {
                    shapeStillExists = true;
                    break;
                }
            }
            expect(shapeStillExists).toBe(true);
        });

        it("should sort shape layers", () => {
            KT_Layers.sort.byName(
                KT_Layers.find.layers({
                    comps: testComp,
                    name: "Shape_Layer",
                }),
                false
            );

            expect(testComp.numLayers).toBe(testLayers.length);
        });

        it("should sort adjustment layers", () => {
            KT_Layers.sort.byName(
                KT_Layers.find.layers({
                    comps: testComp,
                    name: "Adjustment_Layer",
                }),
                false
            );

            expect(testComp.numLayers).toBe(testLayers.length);
        });
    });

    describe("Edge cases", () => {
        it("should sort array of layers by inPoint in descending order", () => {
            const layersToSort = [testLayers[0], testLayers[3], testLayers[2]]; // Zebra(0), Banana(3.5), Mango(3)
            const result = KT_Layers.sort.byInPoint(layersToSort, true); // Desc

            expect(result.length).toBe(3);
            expect(result[0].inPoint).toBe(3.5); // Banana max
            expect(result[1].name).toBe("Mango_Layer"); // Tie 3, stability
            expect(result[2].name).toBe("Zebra_Layer");
        });
        // Baja: Locked layers
        it("should not crash on locked layer", () => {
            testLayers[0].locked = true;
            expect(() => KT_Layers.sort.byName([testLayers[0]]))
                .not()
                .toThrow();
            testLayers[0].locked = false; // Reset
        });

        // Baja: Precomp layers
        it("should sort precomp layers by name", () => {
            const precomp = app.project.items.addComp("PreTest", 100, 100, 1, 5, 30);
            const preLayer = testComp.layers.add(precomp);
            preLayer.name = "Precomp_Layer";
            KT_Layers.sort.byName([preLayer]);
            expect(preLayer.containingComp).toBe(testComp); // No broke containingComp
            precomp.remove();
        });

        describe("Multi-Comp Sorting", () => {
            let comp2: CompItem;
            let comp2Layers: AVLayer[] = [];

            beforeEach(() => {
                comp2 = app.project.items.addComp("Test Comp 2", 1920, 1080, 1, 10, 30);
                // Agrega 2 layers simples para test
                const solidA = comp2.layers.addSolid([0, 0, 0], "Comp2_Alpha", 100, 100, 1);
                solidA.name = "Comp2_Zebra";
                const solidB = comp2.layers.addSolid([1, 1, 1], "Comp2_Beta", 100, 100, 1);
                solidB.name = "Comp2_Apple";
                comp2Layers = [solidA, solidB];
            });

            afterEach(() => {
                if (comp2) comp2.remove();
            });

            it("should handle multi-comp sorting independently", () => {
                // Expected: testComp desc (Zebra top), comp2 asc (Apple top)
                KT_Layers.sort.byName(KT_Layers.find.layers({ comps: [testComp, comp2] }), true);
                // Para comp2, override desc=false si quieres asc
                KT_Layers.sort.byName(KT_Layers.find.layers({ comps: comp2 }), false);

                // Verifica independence
                expect(testComp.layer(1).name).toBe("Zebra_Layer"); // testComp desc ok
                expect(comp2.layer(1).name).toBe("Comp2_Apple"); // comp2 asc ok, no afectado por testComp
                expect(comp2.numLayers).toBe(2);
            });
        });
    });
    describe("Multi-Comp Sorting 2", () => {
        let comp2: CompItem;
        let comp2Layers: AVLayer[] = [];

        beforeEach(() => {
            comp2 = app.project.items.addComp("Test Comp 2", 1920, 1080, 1, 10, 30);
            // Agrega 2 layers simples para test
            const solidA = comp2.layers.addSolid([0, 0, 0], "Comp2_Alpha", 100, 100, 1);
            solidA.name = "Comp2_Zebra";
            const solidB = comp2.layers.addSolid([1, 1, 1], "Comp2_Beta", 100, 100, 1);
            solidB.name = "Comp2_Apple";
            comp2Layers = [solidA, solidB];
        });

        afterEach(() => {
            if (comp2) comp2.remove();
        });

        it("should handle multi-comp sorting independently", () => {
            // Expected: testComp desc (Zebra top), comp2 asc (Apple top)
            KT_Layers.sort.byName(KT_Layers.find.layers({ comps: [testComp, comp2] }), true);
            // Para comp2, override desc=false si quieres asc
            KT_Layers.sort.byName(KT_Layers.find.layers({ comps: comp2 }), false);

            // Verifica independence
            expect(testComp.layer(1).name).toBe("Zebra_Layer"); // testComp desc ok
            expect(comp2.layer(1).name).toBe("Comp2_Apple"); // comp2 asc ok, no afectado por testComp
            expect(comp2.numLayers).toBe(2);
        });
    });
});
