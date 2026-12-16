import { defineConfig } from "@playwright/test";

export default defineConfig({
    testMatch: "tests/*.spec.js",
    timeout: 90000,
    use: {
        baseURL: process.env.PREVIEW_URL || "http://127.0.0.1:8000",
        channel: process.env.CI ? undefined : "chrome",
        viewport: { width: 1380, height: 960 },
    },
});
