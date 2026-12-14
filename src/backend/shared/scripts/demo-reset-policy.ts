export interface DemoResetTarget {
    nodeEnv: string;
    databaseUrl: string;
    storageDriver: string;
    confirmation: string | undefined;
}

export function assertDemoResetAllowed(target: DemoResetTarget): void {
    if (target.nodeEnv !== "development") {
        throw new Error("El reset de datos demo solo se permite en desarrollo.");
    }

    let databaseUrl: URL;
    try {
        databaseUrl = new URL(target.databaseUrl);
    } catch {
        throw new Error("DATABASE_URL no es válida; se cancela el reset demo.");
    }

    if (
        !["localhost", "127.0.0.1"].includes(databaseUrl.hostname) ||
        databaseUrl.port !== "5433"
    ) {
        throw new Error("El reset demo solo se permite en PostgreSQL local, puerto 5433.");
    }

    if (target.storageDriver !== "local") {
        throw new Error("El reset demo requiere almacenamiento local.");
    }

    if (target.confirmation !== "true") {
        throw new Error("Confirmá el borrado local con DEMO_DATA_RESET_CONFIRM=true.");
    }
}
