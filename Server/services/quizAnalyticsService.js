
import ai from "../config/gemini.js";

const generateQuizInsights = async (analytics) => {
    const prompt = `
You are an expert AI academic performance analyst.

Analyze the student's quiz performance and generate personalized learning insights.

Student Performance Data:
${JSON.stringify(analytics, null, 2)}

Instructions:
1. Identify the student's strongest topics.
2. Identify topics that need improvement.
3. Analyze the overall average score.
4. Suggest practical study recommendations.
5. Create a short personalized improvement plan.
6. Keep recommendations simple, encouraging and actionable.
7. Do not invent performance data.
8. If insufficient quiz data is available, clearly mention that more quizzes are needed.

Return ONLY valid JSON in this format:

{
    "overallFeedback": "Short performance summary",
    "performanceLevel": "Beginner",
    "strongAreas": ["Topic 1", "Topic 2"],
    "weakAreas": ["Topic 3"],
    "recommendations": [
        "Recommendation 1",
        "Recommendation 2"
    ],
    "improvementPlan": [
        {
            "day": 1,
            "task": "Revise an important topic"
        },
        {
            "day": 2,
            "task": "Practice topic-based questions"
        },
        {
            "day": 3,
            "task": "Attempt a revision quiz"
        }
    ]
}

Performance level must be Beginner, Intermediate or Advanced.
`;

    const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json"
        }
    });

    const insights = JSON.parse(response.text);

    return insights;
};

export default generateQuizInsights;
