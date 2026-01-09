import { describe, it, expect } from "kt-testing-suite-core";
import { KT_Units } from "../units/index";

describe("KT_Units Core Tests", () => {
    describe("Factory Functions", () => {
        it("should create pixel units", () => {
            const u = KT_Units.pixel(100);
            expect(u.value).toBe(100);
            expect(u.type).toBe("px");
        });

        it("should create percent units", () => {
            const u = KT_Units.percent(50);
            expect(u.value).toBe(50);
            expect(u.type).toBe("percent");
        });

        it("should create time units", () => {
            const s = KT_Units.second(2);
            const f = KT_Units.frame(48);
            expect(s.value).toBe(2);
            expect(f.value).toBe(48);
            expect(s.type).toBe("seconds");
            expect(f.type).toBe("frames");
        });
    });

    describe("Core Conversions (kt-core logic)", () => {
        it("should convert frames to seconds with fps context", () => {
            const f = KT_Units.frame(48);
            const s = f.to("seconds", 24);
            expect(s.value).toBe(2);
        });

        it("should convert percent to scalar with context", () => {
            const p = KT_Units.percent(50);
            const val = p.to("px", 1000);
            expect(val.value).toBe(500);
        });
    });
});
