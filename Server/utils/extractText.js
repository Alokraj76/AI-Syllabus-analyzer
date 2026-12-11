
import { createRequire } from "module";
import mammoth from "mammoth";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

export const extractText = async (file) => {

    if (!file || !file.buffer) {
        throw new Error("No uploaded file received.");
    }

    const extension = file.originalname
        .split(".")
        .pop()
        .toLowerCase();

    let extractedText = "";

    if (extension === "pdf") {

        const result = await pdf(file.buffer);
        extractedText = result.text;

    } else if (extension === "docx") {

        const result = await mammoth.extractRawText({
            buffer: file.buffer
        });

        extractedText = result.value;

    } else {
        throw new Error("Unsupported file format.");
    }

    if (!extractedText.trim()) {
        throw new Error("No readable text found.");
    }

    return extractedText.trim();
};
