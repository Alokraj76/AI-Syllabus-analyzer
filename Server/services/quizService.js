
import ai from "../config/gemini.js";

const generateQuizQuestions = async ({
    syllabusText,
    topic = "General",
    unitName = "All Units",
    difficulty = "Medium",
    questionCount = 10
}) => {
    const prompt = `
You are an expert academic quiz generator.

Generate ${questionCount} multiple-choice questions based ONLY on the provided syllabus content.

SELECTED UNIT:
${unitName}

SELECTED TOPIC:
${topic}

REQUIREMENTS:
1. Generate questions strictly from the provided syllabus content.
2. Focus on the selected topic: ${topic}.
3. Questions must belong only to: ${unitName}.
4. Do not include questions from other units.
5. Difficulty level: ${difficulty}.
6. Each question must have exactly four options.
7. Only one option must be correct.
8. Questions must test conceptual understanding.
9. Do not create duplicate questions.
10. Do not ask questions about information missing from the syllabus.
11. Provide a short explanation for every correct answer.
12. Return exactly ${questionCount} questions.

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

SYLLABUS CONTENT:
${syllabusText}
`;

    const response = await ai.models.generateContent({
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
