import ai from "../config/gemini.js";

const generateSyllabusBreakdown = async (syllabusText) => {
    const prompt = `
You are an expert academic syllabus analyzer.

Analyze the following syllabus and create a structured study plan.

Instructions:
1. Identify the subject and units.
2. Divide each unit into topics and subtopics.
3. Assign difficulty: Easy, Medium, or Hard.
4. Estimate study hours for each topic.
5. Do not invent topics that are not present in the syllabus.

Return ONLY valid JSON in this format:

{
  "subject": "Subject Name",
  "units": [
    {
      "unitName": "Unit 1",
      "topics": [
        {
          "name": "Topic Name",
          "difficulty": "Easy",
          "estimatedHours": 2,
          "subtopics": ["Subtopic 1", "Subtopic 2"]
        }
      ]
    }
  ],
  "totalEstimatedHours": 10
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

    return JSON.parse(response.text);
};

export default generateSyllabusBreakdown;