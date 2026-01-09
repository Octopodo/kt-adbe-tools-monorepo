import { KT_ProjectPath, KT_IPathAdapter } from "kt-core";

class KT_PrPathAdapter implements KT_IPathAdapter<ProjectItem> {
    separator = "//";
    premiereSeparator = "\\";
    public resolvePathCallback: ((path: string) => ProjectItem | undefined) | null = null;
    isContainer = (item: ProjectItem) => item.type === ProjectItemType.BIN;
    getChildren = (item: ProjectItem) => {
        const children: ProjectItem[] = [];
        if (item.type === ProjectItemType.BIN) {
            for (let i = 0; i < item.children.numItems; i++) {
                children.push(item.children[i]);
            }
        }
        return children;
    };
    getName = (item: ProjectItem): string => item.name;

    //Must implement cache and find in order to get the parent fast
    getParent(item: ProjectItem): ProjectItem | null {
        // Optimization: Use Cache if available
        if (this.resolvePathCallback) {
            const parts = item.treePath.split(this.premiereSeparator);
            parts.pop(); // Remove self
            if (parts.length > 0) {
                const parentPath = parts.join(this.separator);
                // O(1) Lookup
                const cachedParent = this.resolvePathCallback(parentPath);
                if (cachedParent) return cachedParent;
            } else {
                // It's Root or invalid
                return null;
            }
        }
        return null;
    }
}

class KT_PremierePath extends KT_ProjectPath<ProjectItem> {
    constructor(adapter: KT_IPathAdapter<ProjectItem>) {
        super(adapter);
    }
    get = (item: ProjectItem): string => {
        return this.normalize(item.treePath);
    };
}

export const KT_PrProjectPath = new KT_PremierePath(new KT_PrPathAdapter());
