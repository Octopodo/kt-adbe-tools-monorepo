import { KT_AeIsLayers } from "./layers";

class KT_AeProjectCheckers extends KT_AeIsLayers {
    comp = (item: any): item is CompItem => {
        return item instanceof CompItem;
    };

    folder = (item: any): item is FolderItem => {
        return item instanceof FolderItem;
    };

    image = (item: any): item is FootageItem => {
        return (
            !(item instanceof CompItem) &&
            item instanceof FootageItem &&
            !item.hasAudio &&
            item.hasVideo &&
            item.duration === 0
        );
    };

    video = (item: any): item is FootageItem => {
        return (
            !(item instanceof CompItem) &&
            item instanceof FootageItem &&
            item.hasVideo &&
            item.duration > 0
        );
    };

    audio = (item: any): item is FootageItem => {
        return (
            !(item instanceof CompItem) &&
            item instanceof FootageItem &&
            item.hasAudio &&
            !item.hasVideo &&
            item.duration > 0
        );
    };

    footage = (item: any): item is FootageItem => {
        return !(item instanceof CompItem) && item instanceof FootageItem;
    };

    solid = (item: any): item is FootageItem => {
        return (
            !(item instanceof CompItem) &&
            item instanceof FootageItem &&
            item.mainSource instanceof SolidSource
        );
    };

    item = (item: any): item is _ItemClasses => {
        return (
            this.comp(item) ||
            this.footage(item) ||
            this.folder(item) ||
            this.audio(item) ||
            this.video(item) ||
            this.image(item) ||
            this.solid(item)
        );
    };
}

// export interface IKT_AeProjectCheckers extends __KT_AeProjectCheckers {}
export { KT_AeProjectCheckers };
