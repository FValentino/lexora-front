import { AppDataSource } from "./data-source.js";

let initialization: Promise<void> | null = null;

export function ensureDataSource(): Promise<void> {
    if (AppDataSource.isInitialized) {
        return Promise.resolve();
    }

    if (!initialization) {
        initialization = AppDataSource.initialize()
            .then(() => undefined)
            .catch((error: unknown) => {
                initialization = null;
                throw error;
            });
    }

    return initialization;
}
