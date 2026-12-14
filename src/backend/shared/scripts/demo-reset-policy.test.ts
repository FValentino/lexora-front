import assert from "node:assert/strict";
import { test } from "node:test";
import { assertDemoResetAllowed } from "./demo-reset-policy";

const localDevelopmentTarget = {
    nodeEnv: "development",
    databaseUrl: "postgresql://test:test@127.0.0.1:5433/lexora",
    storageDriver: "local",
    confirmation: "true",
};

test("allows a confirmed local development reset", () => {
    assert.doesNotThrow(() => assertDemoResetAllowed(localDevelopmentTarget));
});

test("refuses production, remote databases, remote storage, and missing confirmation", () => {
    const unsafeTargets = [
        { ...localDevelopmentTarget, nodeEnv: "production" },
        { ...localDevelopmentTarget, databaseUrl: "postgresql://host.example:5433/lexora" },
        { ...localDevelopmentTarget, databaseUrl: "postgresql://127.0.0.1:5432/lexora" },
        { ...localDevelopmentTarget, storageDriver: "r2" },
        { ...localDevelopmentTarget, confirmation: undefined },
    ];

    for (const target of unsafeTargets) {
        assert.throws(() => assertDemoResetAllowed(target));
    }
});
