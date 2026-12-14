import dotenv from "dotenv";

dotenv.config({
    path: `.env.${process.env.NODE_ENV || "development"}`,
});

function getRequiredEnv(name: string): string {
    const value = process.env[name];

    if (!value) {
        throw new Error(`Falta configurar la variable de entorno ${name}`);
    }

    return value;
}

function getBooleanEnv(name: string, fallback: boolean): boolean {
    const value = process.env[name];

    if (value === undefined || value === "") {
        return fallback;
    }

    return value.toLowerCase() !== "false";
}

function getIntegerEnv(name: string, fallback: number): number {
    const value = Number(process.env[name]);

    return Number.isInteger(value) && value > 0 ? value : fallback;
}

export const env = {
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: Number(process.env.PORT || 3000),
    DATABASE_URL: getRequiredEnv("DATABASE_URL"),
    DATABASE_SSL: getBooleanEnv("DATABASE_SSL", true),
    DATABASE_SSL_REJECT_UNAUTHORIZED: getBooleanEnv("DATABASE_SSL_REJECT_UNAUTHORIZED", true),
    DB_POOL_MAX: getIntegerEnv("DB_POOL_MAX", 10),
    JWT_SECRET: getRequiredEnv("JWT_SECRET"),
    DEV_ADMIN_PASSWORD: process.env.DEV_ADMIN_PASSWORD,
    DEV_USER_PASSWORD: process.env.DEV_USER_PASSWORD,
    STORAGE_DRIVER: process.env.STORAGE_DRIVER || (process.env.NODE_ENV === "production" ? "r2" : "local"),
    LOCAL_STORAGE_PATH: process.env.LOCAL_STORAGE_PATH || ".local-storage",
    R2_ACCOUNT_ID: process.env.R2_ACCOUNT_ID,
    R2_BUCKET: process.env.R2_BUCKET,
    R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY,
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    AI_GROQ_BASE_URL: process.env.AI_GROQ_BASE_URL || "https://api.groq.com/openai/v1",
    AI_GROQ_MODEL: process.env.AI_GROQ_MODEL || "gpt-oss-120b",
    AI_TIMEOUT_MS: getIntegerEnv("AI_TIMEOUT_MS", 30_000),
    AI_RATE_LIMIT_WINDOW_MS: getIntegerEnv("AI_RATE_LIMIT_WINDOW_MS", 60_000),
    AI_RATE_LIMIT_MAX_REQUESTS: getIntegerEnv("AI_RATE_LIMIT_MAX_REQUESTS", 10),
    AI_DAILY_TOKEN_BUDGET: getIntegerEnv("AI_DAILY_TOKEN_BUDGET", 20_000),
    AI_MAX_CONTEXT_CHARS: getIntegerEnv("AI_MAX_CONTEXT_CHARS", 12_000),
    AI_MAX_OUTPUT_TOKENS: getIntegerEnv("AI_MAX_OUTPUT_TOKENS", 2_000),
};