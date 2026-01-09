import { describe, it, expect, runTests, beforeAll, afterAll, beforeEach, afterEach } from "kt-testing-suite-core";
import { KT_Project } from "../index";

describe("KtPrProjectTools Tests", () => {
    it("should be able to create a new instance of KtPrProjectTools", () => {
        expect(KT_Project).toBeDefined();
        const item = app.project.rootItem.children[0];
        const reflection = item.reflect;
        $.writeln(`First child item name: ${reflection}`);
    });
});

runTests();
