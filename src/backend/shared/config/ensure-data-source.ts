import { AppDataSource } from "./data-source";

let initialization: Promise<void> | null = null;

export function ensureDataSource(): Promise<void> {
    if (AppDataSource.isInitialized) {
        return Promise.resolve();
    }

    if (!initialization) {
        initialization = AppDataSource.initialize()
            .then(() => AppDataSource.runMigrations())
            .then(() => undefined)
            .catch((error: unknown) => {
                initialization = null;
                throw error;
            });
    }

    return initialization;
}
