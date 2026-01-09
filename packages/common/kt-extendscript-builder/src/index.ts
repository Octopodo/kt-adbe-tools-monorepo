// src/index.ts
// src/index.ts

import { Builder } from './lib/builder/Builder';
import type { BuildOptions } from './types';
import { createRollupConfig } from './lib/config/createRollupConfig'; // Importa la función de configuración de Rollup

export type { BuildOptions } from './types';
export { Builder } from './lib/builder/Builder';
export { createRollupConfig } 

// Nueva función para build solo de ExtendScript (usando Rollup directamente)
export async function buildExtendScript(options: Partial<BuildOptions>): Promise<void> {
    const rollupConfig = createRollupConfig(options);
    if (options.watch) {
        // Ejecuta en modo watch si se especifica
        await rollupConfig.watch();
    } else {
        // Ejecuta el build normal
        await rollupConfig.build();
    }
}