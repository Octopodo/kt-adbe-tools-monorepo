// Tests for ExtendScript
import {
    describe,
    it,
    expect,
    runTests,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
} from 'kt-testing-suite-core';

describe('Example Test Suite', () => {
    it('Should run correctly', () => {
      const sum = 1 + 1;
      expect(sum).toBe(2);
      expect(sum).toBeNumber();

    });
});

runTests();