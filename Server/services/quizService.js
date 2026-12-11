
import ai from "../config/gemini.js";

const generateQuizQuestions = async ({
    syllabusText,
    topic = "General",
    difficulty = "Medium",
    questionCount = 10
}) => {
    const prompt = `
You are an expert academic quiz generator.

Generate ${questionCount} multiple-choice questions based ONLY on the provided syllabus content.

Requirements:
1. Focus on the selected topic: ${topic}.
2. Difficulty level: ${difficulty}.
3. Each question must have exactly four options.
4. Only one option must be correct.
5. Questions must test conceptual understanding.
6. Do not create duplicate questions.
7. Do not ask questions about information missing from the syllabus.
8. Provide a short explanation for every correct answer.
9. Return exactly ${questionCount} questions.

Return ONLY valid JSON in this format:

{
    "questions": [
        {
            "question": "Question text?",
            "options": [
                "Option A",
                "Option B",
                "Option C",
                "Option D"
            ],
            "correctAnswer": "Option A",
            "explanation": "Explanation of the correct answer."
        }
    ]
}

Syllabus:
${syllabusText}
`;

    const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json"
        }
    });

    const result = JSON.parse(response.text);

    if (
        !Array.isArray(result.questions) ||
        result.questions.length !== questionCount
    ) {
        throw new Error("Gemini returned an invalid number of questions.");
    }

    return result.questions;
};

export default generateQuizQuestions;
