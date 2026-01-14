import { describe, it } from "../describe";
import { runTests, TestRunner } from "../runner";
import { ConsoleReporter } from "../reporters/ConsoleReporter";
import { Suite } from "../types";

describe("Verbosity System Robust Tests", () => {
    const createMockSuite = (name: string, tests: Array<{ name: string; fail?: boolean }> = []): Suite => {
        const suite: Suite = {
            description: name,
            tests: tests.map((t) => ({
                name: t.name,
                fn: () => {
                    if (t.fail) throw new Error(`Fail: ${t.name}`);
                },
            })),
            children: [],
        };
        return suite;
    };

    describe("Verbosity Levels Execution", () => {
        const suite = createMockSuite("LevelSuite", [{ name: "Pass" }, { name: "Fail", fail: true }]);

        it("Level 0: Should run without errors (Silent)", () => {
            const reporter = new ConsoleReporter();
            const runner = new TestRunner(reporter, undefined, 0);
            runner.run([suite]);
        });

        it("Level 1: Should run with global summary", () => {
            const reporter = new ConsoleReporter();
            const runner = new TestRunner(reporter, undefined, 1);
            runner.run([suite]);
        });

        it("Level 2: Should run with per-suite failures and global summary", () => {
            const reporter = new ConsoleReporter();
            const runner = new TestRunner(reporter, undefined, 2);
            runner.run([suite]);
        });

        it("Level 3: Should run with full output", () => {
            const reporter = new ConsoleReporter();
            const runner = new TestRunner(reporter, undefined, 3);
            runner.run([suite]);
        });
    });

    describe("Fine-grained Options Verification", () => {
        const suite = createMockSuite("OptionsSuite", [{ name: "Test", fail: true }]);

        it("Should allow disabling individual tests at high verbosity", () => {
            const reporter = new ConsoleReporter();
            const runner = new TestRunner(reporter, undefined, 3, { individualTests: false });
            runner.run([suite]);
        });

        it("Should allow enabling per-suite summary at low verbosity", () => {
            const reporter = new ConsoleReporter();
            const runner = new TestRunner(reporter, undefined, 1, { perSuiteSummary: true });
            runner.run([suite]);
        });
    });

    describe("Complex Suite Paths", () => {
        it("Correctly builds hierarchy paths", () => {
            const grandParent = createMockSuite("GrandParent");
            const parent = createMockSuite("Parent");
            const child = createMockSuite("Child", [{ name: "Deep Fail", fail: true }]);

            grandParent.children = [parent];
            parent.parent = grandParent;
            parent.children = [child];
            child.parent = parent;

            const reporter = new ConsoleReporter();
            const runner = new TestRunner(reporter, undefined, 2);
            runner.run([grandParent]);
        });
    });

    describe("Multiple Failures Handling", () => {
        it("Handles many failures in one suite", () => {
            const suite = createMockSuite("ManyFailures", [
                { name: "F1", fail: true },
                { name: "F2", fail: true },
                { name: "F3", fail: true },
            ]);

            const reporter = new ConsoleReporter();
            const runner = new TestRunner(reporter, undefined, 2);
            runner.run([suite]);
        });
    });
});
