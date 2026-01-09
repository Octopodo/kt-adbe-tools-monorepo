const config = {
    dependencies: {
        'kt-extendscript-builder': 'latest',
        'kt-testing-suite-core': 'latest'
    },
    filesToReplace: {
        'vite.es.config.ts': 'templates/vite.es.config.ts',
        'kt.config.json': 'templates/kt.config.json',
        'src/jsx/tests/tests.ts': 'templates/tests.ts'
    },
    scripts: {
        'kt-build-tests': 'kt-build kt-build-tests',
        'kt-debug-build-tests': 'kt-build kt-debug-build-tests'
    }
};
export default config;
