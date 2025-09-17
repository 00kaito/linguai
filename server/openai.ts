import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user

export interface LessonContent {
  title: string;
  englishVariants: string[];
  dialogue: { speaker: string; message: string }[];
  synonyms: { category: string; items: { english: string; polish: string }[] }[];
  translationPhrases: string[];
}

export interface ExerciseEvaluation {
  score: number;
  feedback: string;
}

export async function generateLessonContent(polishText: string): Promise<LessonContent> {
  try {
    const prompt = `
You are an AI English teacher creating personalized lessons for Polish speakers. Based on the following Polish text, create a comprehensive English lesson.

Polish text: "${polishText}"

Generate a JSON response with the following structure:
{
  "title": "A descriptive lesson title in Polish",
  "englishVariants": [
    "Formal/business version in English",
    "Diplomatic version in English", 
    "Direct version in English"
  ],
  "dialogue": [
    {"speaker": "JA", "message": "First English dialogue message from learner"},
    {"speaker": "KL", "message": "English response from client/partner"}, 
    {"speaker": "JA", "message": "Second English dialogue message from learner"},
    {"speaker": "KL", "message": "Another English response from client/partner"},
    {"speaker": "JA", "message": "Third English dialogue message from learner"},
    {"speaker": "KL", "message": "Final English response from client/partner"}
  ],
  "synonyms": [
    {
      "category": "Polish category name (e.g., 'Negocjować')",
      "items": [
        {"english": "negotiate", "polish": "negocjować"},
        {"english": "discuss terms", "polish": "omawiać warunki"},
        {"english": "reach an agreement", "polish": "dojść do porozumienia"},
        {"english": "work out a deal", "polish": "wypracować umowę"}
      ]
    },
    {
      "category": "Another Polish category name",
      "items": [
        {"english": "English phrase 1", "polish": "Polish translation 1"},
        {"english": "English phrase 2", "polish": "Polish translation 2"},
        {"english": "English phrase 3", "polish": "Polish translation 3"},
        {"english": "English phrase 4", "polish": "Polish translation 4"}
      ]
    },
    {
      "category": "Third Polish category name", 
      "items": [
        {"english": "English phrase 1", "polish": "Polish translation 1"},
        {"english": "English phrase 2", "polish": "Polish translation 2"},
        {"english": "English phrase 3", "polish": "Polish translation 3"},
        {"english": "English phrase 4", "polish": "Polish translation 4"}
      ]
    }
  ],
  "translationPhrases": [
    "Specific Polish phrase 1 to translate",
    "Specific Polish phrase 2 to translate", 
    "Specific Polish phrase 3 to translate",
    "Specific Polish phrase 4 to translate",
    "Specific Polish phrase 5 to translate"
  ]
}

Requirements:
- Create 3 different English variants: formal/business, diplomatic, and direct
- Generate a detailed dialogue with 6 exchanges (at least 2000 characters total) showing various ways to express the concept in realistic business/professional conversations
- Provide 3 synonym categories with 4 English phrases/expressions each, including both single words and longer expressions/phrases. Each item must have English text with Polish translation.
- Generate 5 specific Polish phrases related to the original text for translation exercises
- Include a mix of single words, short phrases, and longer expressions in synonyms
- Focus on practical, professional English expressions with variety in formality levels
- Ensure all content is contextually relevant to the original Polish text
- Make dialogue realistic with natural flow and context
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert English teacher for Polish speakers. Create comprehensive, practical lessons."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Validate the response structure
    if (!result.title || !result.englishVariants || !result.dialogue || !result.synonyms) {
      throw new Error("Invalid lesson content structure received from AI");
    }

    return result as LessonContent;
  } catch (error) {
    console.error("Error generating lesson content:", error);
    throw new Error("Failed to generate lesson content: " + (error as Error).message);
  }
}

export async function evaluateExercise(
  exerciseType: string,
  question: string,
  userAnswer: string,
  originalPolishText: string
): Promise<ExerciseEvaluation> {
  try {
    const prompt = `
You are an AI English teacher evaluating a student's exercise submission. 

Exercise Type: ${exerciseType}
Question: ${question}
Student's Answer: ${userAnswer}
Original Polish Text: ${originalPolishText}

Evaluate the student's answer and provide a JSON response with:
{
  "score": number (0-100),
  "feedback": "Detailed constructive feedback in Polish"
}

Evaluation criteria based on exercise type:
- translation: Accuracy of translation, appropriate register, natural English
- professional_writing: Professional tone, clarity, grammar, appropriateness
- synonym_matching: Correct understanding of synonymous relationships
- essay: Grammar, vocabulary usage, coherence, relevance to topic, length appropriateness

Provide encouraging but honest feedback in Polish. If the score is below 70, suggest specific improvements.
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a patient, encouraging English teacher who provides constructive feedback in Polish."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Validate the response structure
    if (typeof result.score !== 'number' || !result.feedback) {
      throw new Error("Invalid evaluation structure received from AI");
    }

    // Ensure score is within valid range
    const score = Math.max(0, Math.min(100, Math.round(result.score)));

    return {
      score,
      feedback: result.feedback
    };
  } catch (error) {
    console.error("Error evaluating exercise:", error);
    throw new Error("Failed to evaluate exercise: " + (error as Error).message);
  }
}
