
import ai from "./config/gemini.js";

const testGemini = async () => {
    try {
        console.log("Connecting to Gemini AI...");

        const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: "Explain data structures in 3 simple points."
        });

        console.log("\nGemini API Connected Successfully!");
        console.log("\nAI Response:\n");
        console.log(response.text);

    } catch (error) {
        console.error("Gemini API Error:", error.message);
    }
};

testGemini();
