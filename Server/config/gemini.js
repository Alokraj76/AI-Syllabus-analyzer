
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

// Three Gemini API configurations
const configurations = [
    {
        name: "Lite Key 1",
        key: process.env.GEMINI_API_KEY_1,
        model: process.env.GEMINI_LITE_MODEL,
    },
    {
        name: "Lite Key 2",
        key: process.env.GEMINI_API_KEY_2,
        model: process.env.GEMINI_LITE_MODEL,
    },
    {
        name: "Normal Flash Key",
        key: process.env.GEMINI_API_KEY_3,
        model: process.env.GEMINI_FLASH_MODEL,
    },
].filter(config => config.key && config.model);

// Validate configuration
if (configurations.length === 0) {
    throw new Error("No Gemini API keys or models configured in Server/.env");
}

// Create Gemini clients
const clients = configurations.map(config => ({
    ...config,
    client: new GoogleGenAI({
        apiKey: config.key,
    }),
}));

// Identify errors for which another key should be tried
const shouldRetry = (error) => {
    const status = Number(error?.status || error?.code);
    const message = String(error?.message || "").toLowerCase();

    return (
        [401, 403, 429, 500, 502, 503, 504].includes(status) ||
        /quota|rate limit|resource exhausted|temporarily unavailable|overloaded/.test(message)
    );
};

// Centralized Gemini fallback wrapper
const ai = {
    models: {
        async generateContent(params) {
            let lastError;

            for (const config of clients) {
                try {
                    console.log(
                        `Trying Gemini: ${config.name} | Model: ${config.model}`
                    );

                    const response = await config.client.models.generateContent({
                        ...params,
                        model: config.model,
                    });

                    console.log(`Gemini successful: ${config.name}`);

                    return response;

                } catch (error) {
                    lastError = error;

                    console.error(
                        `Gemini failed (${config.name}):`,
                        error.message
                    );

                    if (!shouldRetry(error)) {
                        throw error;
                    }

                    console.log("Trying next Gemini API configuration...");
                }
            }

            throw new Error(
                `All Gemini API configurations failed. Last error: ${
                    lastError?.message || "Unknown error"
                }`
            );
        },
    },
};

export default ai;
