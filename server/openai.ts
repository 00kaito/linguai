import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user

export interface LessonContent {
  title: string;
  englishVariants: string[];
  dialogue: { speaker: string; message: string }[];
  synonymSynonyms: { english: string; synonym: string }[];
  synonymTranslations: { english: string; polish: string }[];
  expressions: { original: string; alternative: string }[];
}

export interface ExerciseContent {
  translationPhrases: string[];
  professionalWritingPrompt: string;
  essayPrompt: string;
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
  "synonymSynonyms": [
    {"english": "original word 1", "synonym": "synonym for word 1"},
    {"english": "original word 2", "synonym": "synonym for word 2"},
    {"english": "original word 3", "synonym": "synonym for word 3"},
    {"english": "original word 4", "synonym": "synonym for word 4"},
    {"english": "original word 5", "synonym": "synonym for word 5"},
    {"english": "original word 6", "synonym": "synonym for word 6"},
    {"english": "original word 7", "synonym": "synonym for word 7"},
    {"english": "original word 8", "synonym": "synonym for word 8"},
    {"english": "original word 9", "synonym": "synonym for word 9"},
    {"english": "original word 10", "synonym": "synonym for word 10"}
  ],
  "synonymTranslations": [
    {"english": "English phrase 1", "polish": "Polish translation 1"},
    {"english": "English phrase 2", "polish": "Polish translation 2"},
    {"english": "English phrase 3", "polish": "Polish translation 3"},
    {"english": "English phrase 4", "polish": "Polish translation 4"},
    {"english": "English phrase 5", "polish": "Polish translation 5"},
    {"english": "English phrase 6", "polish": "Polish translation 6"},
    {"english": "English phrase 7", "polish": "Polish translation 7"},
    {"english": "English phrase 8", "polish": "Polish translation 8"},
    {"english": "English phrase 9", "polish": "Polish translation 9"},
    {"english": "English phrase 10", "polish": "Polish translation 10"}
  ],
  "expressions": [
    {"original": "original expression 1", "alternative": "alternative way to say it 1"},
    {"original": "original expression 2", "alternative": "alternative way to say it 2"},
    {"original": "original expression 3", "alternative": "alternative way to say it 3"},
    {"original": "original expression 4", "alternative": "alternative way to say it 4"},
    {"original": "original expression 5", "alternative": "alternative way to say it 5"},
    {"original": "original expression 6", "alternative": "alternative way to say it 6"},
    {"original": "original expression 7", "alternative": "alternative way to say it 7"},
    {"original": "original expression 8", "alternative": "alternative way to say it 8"},
    {"original": "original expression 9", "alternative": "alternative way to say it 9"},
    {"original": "original expression 10", "alternative": "alternative way to say it 10"}
  ]
}

Requirements:
- Create 3 different English variants: formal/business, diplomatic, and direct
- Generate a detailed dialogue with 6 exchanges (at least 2000 characters total) showing various ways to express the concept in realistic business/professional conversations
- Provide 10 English words with their synonyms for matching exercise
- Provide 10 English phrases with Polish translations for translation matching exercise  
- Provide 10 English expressions with alternative ways to express them in English
- Focus on practical, professional English expressions with variety in formality levels
- Ensure all content is contextually relevant to the original Polish text
- Make dialogue realistic with natural flow and context (minimum 2000 characters)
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
    if (!result.title || !result.englishVariants || !result.dialogue || !result.synonymSynonyms || !result.synonymTranslations || !result.expressions) {
      throw new Error("Invalid lesson content structure received from AI");
    }

    return result as LessonContent;
  } catch (error) {
    console.error("Error generating lesson content:", error);
    throw new Error("Failed to generate lesson content: " + (error as Error).message);
  }
}

export async function generateExerciseContent(polishText: string, lessonTitle: string): Promise<ExerciseContent> {
  try {
    const prompt = `
You are an AI English teacher creating exercises for Polish speakers. Based on the following Polish text and lesson title, create specific exercise content.

Polish text: "${polishText}"
Lesson title: "${lessonTitle}"

Generate a JSON response with the following structure:
{
  "translationPhrases": [
    "Specific Polish phrase 1 to translate to English",
    "Specific Polish phrase 2 to translate to English", 
    "Specific Polish phrase 3 to translate to English",
    "Specific Polish phrase 4 to translate to English",
    "Specific Polish phrase 5 to translate to English"
  ],
  "professionalWritingPrompt": "Write a professional and assertive text expressing: '[original Polish text]'",
  "essayPrompt": "Write an essay (maximum 2000 characters) related to the topic: '[lesson title]'"
}

Requirements:
- Generate 5 specific Polish phrases from the original text for translation exercises
- Create a professional writing prompt that asks to express the original Polish concept professionally
- Create an essay prompt related to the lesson topic with 2000 character limit
- All prompts should be in Polish language
- Focus on practical, business-relevant content
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert English teacher for Polish speakers. Create practical, engaging exercises."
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
    if (!result.translationPhrases || !result.professionalWritingPrompt || !result.essayPrompt) {
      throw new Error("Invalid exercise content structure received from AI");
    }

    return result as ExerciseContent;
  } catch (error) {
    console.error("Error generating exercise content:", error);
    throw new Error("Failed to generate exercise content: " + (error as Error).message);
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
