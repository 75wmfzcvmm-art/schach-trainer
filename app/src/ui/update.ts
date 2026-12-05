import { signal } from "@preact/signals";

export const needRefresh = signal(false);
let updater: ((reload?: boolean) => Promise<void>) | null = null;
export const setUpdater = (u: (reload?: boolean) => Promise<void>) => { updater = u; };
export const applyUpdate = () => (updater ? updater(true) : Promise.resolve(location.reload()));
