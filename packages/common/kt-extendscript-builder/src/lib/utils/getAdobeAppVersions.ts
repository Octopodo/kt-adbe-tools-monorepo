import * as fs from 'fs';
import * as path from 'path';

interface AdobeAppVersions {
    [appName: string]: string[];
}

export function getAdobeAppVersions(): AdobeAppVersions {
    let typesForAdobePath: string;
    try {
        // Try to resolve the package using Node's resolution logic
        // We look for 'types-for-adobe/package.json' to ensure we get the root of the package
        const pkgPath = require.resolve('types-for-adobe/package.json', { paths: [process.cwd()] });
        typesForAdobePath = path.dirname(pkgPath);
    } catch (e) {
        // Fallback: try looking in node_modules locally and walking up (though require.resolve should handle this)
         typesForAdobePath = path.join(process.cwd(), 'node_modules', 'types-for-adobe');
         // Also check legacy capitalization
         if (!fs.existsSync(typesForAdobePath)) {
            typesForAdobePath = path.join(process.cwd(), 'node_modules', 'Types-for-Adobe');
         }
    }

    if (!fs.existsSync(typesForAdobePath)) {
        // Try root node_modules if we are in a monorepo structure and simple resolution failed
        const rootPath = path.resolve(process.cwd(), '../../node_modules/types-for-adobe');
        if(fs.existsSync(rootPath)) {
             typesForAdobePath = rootPath;
        } else {
             throw new Error(`No se encontró el directorio types-for-adobe. Searched at: ${typesForAdobePath}`);
        }
    }

    const appFolders = fs
        .readdirSync(typesForAdobePath, { withFileTypes: true })
        .filter((dirent) => dirent.isDirectory())
        .map((dirent) => dirent.name);

    const adobeApps = ['AfterEffects', 'Animate', 'Audition', 'Illustrator', 'InDesign', 'Photoshop', 'Premiere'];

    const apps = appFolders.filter((app) => adobeApps.includes(app));
    const appVersions: AdobeAppVersions = {};

    for (const app of apps) {
        const appPath = path.join(typesForAdobePath, app);
        const versionFolders = fs
            .readdirSync(appPath, { withFileTypes: true })
            .filter((dirent) => dirent.isDirectory())
            .map((dirent) => dirent.name);

        appVersions[app] = versionFolders.sort();
    }

    return appVersions;
}
