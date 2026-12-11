
import ai from "../config/gemini.js";

const generateStudySchedule = async (
    syllabusBreakdown,
    dailyStudyHours,
    startDate
) => {
    const prompt = `
You are an expert academic study planner.

Create a realistic day-wise study schedule using the syllabus below.

STUDY SETTINGS:
- Daily study time: ${dailyStudyHours} hours
- Start date: ${startDate}
- Schedule every topic from the syllabus.
- Divide difficult topics across multiple days when needed.
- Prioritize topics based on difficulty.
- Do not schedule more than ${dailyStudyHours} hours per day.
- Do not invent topics outside the syllabus.
- Use dates in YYYY-MM-DD format.
- Include all syllabus topics.

SYLLABUS:
${JSON.stringify(syllabusBreakdown)}

Return ONLY valid JSON in this format:

{
  "tasks": [
    {
      "unitName": "Unit 1",
      "topicName": "Introduction to Machine Learning",
      "date": "2026-11-02",
      "estimatedHours": 2,
      "difficulty": "Easy"
    }
  ]
}
`;

    const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json"
        }
    });

    const result = JSON.parse(response.text);

    if (!Array.isArray(result.tasks) || result.tasks.length === 0) {
        throw new Error("Gemini returned an empty study schedule.");
    }

    return result.tasks;
};

export default generateStudySchedule;
