import { TestReporter, TestResult, VerbosityLevel, VerbosityOptions } from "./types";
import { Suite, Test } from "../types";

export class ConsoleReporter implements TestReporter {
    private level: VerbosityLevel = 3;
    private options: VerbosityOptions = {
        individualTests: true,
        perSuiteSummary: true,
        globalSummary: true,
    };
    private suiteFailures: { [suiteDescription: string]: string[] } = {};
    private currentSuiteStack: string[] = [];

    setVerbosity(level: VerbosityLevel, options?: Partial<VerbosityOptions>): void {
        this.level = level;

        // Default options based on level
        this.options.globalSummary = level >= 1;
        this.options.perSuiteSummary = level >= 2;
        this.options.individualTests = level >= 3;

        // Override with specific options if provided
        if (options) {
            if (options.globalSummary !== undefined) this.options.globalSummary = options.globalSummary;
            if (options.perSuiteSummary !== undefined) this.options.perSuiteSummary = options.perSuiteSummary;
            if (options.individualTests !== undefined) this.options.individualTests = options.individualTests;
            if (options.executionTime !== undefined) this.options.executionTime = options.executionTime;
        }
    }

    onStart(): void {
        this.suiteFailures = {};
        this.currentSuiteStack = [];
    }

    onSuiteStart(suite: Suite): void {
        this.currentSuiteStack.push(suite.description);
        if (this.options.individualTests) {
            $.writeln(`Suite: ${suite.description}`);
        }
    }

    onTestStart(test: Test): void {
        if (this.options.individualTests) {
            $.writeln(`  Test: ${test.name}`);
        }
    }

    onTestEnd(test: Test, result: TestResult): void {
        if (result.status === "failed") {
            const suitePath = this.currentSuiteStack.join("/");
            if (!this.suiteFailures[suitePath]) {
                this.suiteFailures[suitePath] = [];
            }
            this.suiteFailures[suitePath].push(test.name);
        }

        if (this.options.individualTests) {
            if (result.status === "passed") {
                $.writeln("    ✅ Passed");
            } else if (result.status === "failed") {
                const error = result.error!;
                $.writeln(`    ❌ Failed: ${error.message}
                            ${error.fileName || ""}
                            ${error.line || ""}`);
            } else {
                $.writeln("    ⚠️ Skipped");
            }
        }
    }

    onSuiteEnd(_suite: Suite): void {
        this.currentSuiteStack.pop();
    }

    onFinished(results: { passed: number; failed: number; total: number }): void {
        let hasFailures = false;
        for (const suitePath in this.suiteFailures) {
            if (this.suiteFailures.hasOwnProperty(suitePath)) {
                hasFailures = true;
                break;
            }
        }

        if (this.options.perSuiteSummary && hasFailures) {
            $.writeln("\nFailed Tests by Suite:");
            for (const suitePath in this.suiteFailures) {
                $.writeln(`${suitePath}:`);
                const failures = this.suiteFailures[suitePath];
                for (let i = 0; i < failures.length; i++) {
                    $.writeln(`  ❌ ${failures[i]}`);
                }
            }
        }

        if (this.options.globalSummary) {
            $.writeln("\nTest Results:");
            $.writeln(`Passed: ${results.passed}`);
            $.writeln(`Failed: ${results.failed}`);
            if (this.options.executionTime) {
                // Future: add execution time here
            }
        }
    }
}
