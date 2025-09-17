import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLessonSchema, insertExerciseSchema } from "@shared/schema";
import { generateLessonContent, generateExerciseContent, evaluateExercise } from "./openai.js";

// Helper functions for deterministic matching exercise evaluation
function evaluateSynonymMatching(userAnswer: string, synonymSynonyms: {english: string, synonym: string}[]): {score: number, feedback: string} {
  const pairs = userAnswer.split(", ").map(pair => {
    const [english, synonym] = pair.split("->").map(s => s.trim());
    return { english, synonym };
  });
  
  let correctCount = 0;
  const feedback: string[] = [];
  
  for (const pair of pairs) {
    const correctMatch = synonymSynonyms.find(s => s.english === pair.english && s.synonym === pair.synonym);
    if (correctMatch) {
      correctCount++;
    } else {
      const correctSynonym = synonymSynonyms.find(s => s.english === pair.english)?.synonym;
      if (correctSynonym) {
        feedback.push(`"${pair.english}" -> "${correctSynonym}" (nie "${pair.synonym}")`);
      }
    }
  }
  
  const score = Math.round((correctCount / synonymSynonyms.length) * 100);
  const feedbackText = score === 100 
    ? "Doskonale! Wszystkie dopasowania są prawidłowe."
    : `Poprawnych dopasowań: ${correctCount}/${synonymSynonyms.length}. ${feedback.join("; ")}`;
    
  return { score, feedback: feedbackText };
}

function evaluatePolishMatching(userAnswer: string, synonymTranslations: {english: string, polish: string}[]): {score: number, feedback: string} {
  const pairs = userAnswer.split(", ").map(pair => {
    const [english, polish] = pair.split("->").map(s => s.trim());
    return { english, polish };
  });
  
  let correctCount = 0;
  const feedback: string[] = [];
  
  for (const pair of pairs) {
    const correctMatch = synonymTranslations.find(s => s.english === pair.english && s.polish === pair.polish);
    if (correctMatch) {
      correctCount++;
    } else {
      const correctTranslation = synonymTranslations.find(s => s.english === pair.english)?.polish;
      if (correctTranslation) {
        feedback.push(`"${pair.english}" -> "${correctTranslation}" (nie "${pair.polish}")`);
      }
    }
  }
  
  const score = Math.round((correctCount / synonymTranslations.length) * 100);
  const feedbackText = score === 100 
    ? "Doskonale! Wszystkie tłumaczenia są prawidłowe."
    : `Poprawnych tłumaczeń: ${correctCount}/${synonymTranslations.length}. ${feedback.join("; ")}`;
    
  return { score, feedback: feedbackText };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Generate lesson from Polish text
  app.post("/api/lessons/generate", async (req, res) => {
    try {
      const { polishText } = req.body;
      
      if (!polishText || typeof polishText !== 'string') {
        return res.status(400).json({ message: "Polish text is required" });
      }

      // Generate lesson content using OpenAI (separate call)
      const lessonContent = await generateLessonContent(polishText);
      
      // Generate exercise content using OpenAI (separate call)
      const exerciseContent = await generateExerciseContent(polishText, lessonContent.title);
      
      // Create lesson in database
      const lesson = await storage.createLesson({
        title: lessonContent.title,
        polishText: polishText,
        englishVariants: lessonContent.englishVariants,
        dialogue: lessonContent.dialogue,
        synonymSynonyms: lessonContent.synonymSynonyms,
        synonymTranslations: lessonContent.synonymTranslations,
        expressions: lessonContent.expressions,
        translationPhrases: exerciseContent.translationPhrases,
      });

      // Create exercises for this lesson
      const exerciseTemplates = [
        {
          type: "translation",
          question: `Przetłumacz poniższe zwroty na angielski:\n\n${exerciseContent.translationPhrases.map((phrase: string, i: number) => `${i + 1}. ${phrase}`).join('\n')}`,
        },
        {
          type: "professional_writing",
          question: exerciseContent.professionalWritingPrompt,
        },
        {
          type: "essay",
          question: exerciseContent.essayPrompt,
        },
        {
          type: "english_synonym_matching",
          question: "Dopasuj angielskie słowa do ich synonimów:",
        },
        {
          type: "english_polish_matching",
          question: "Dopasuj angielskie zwroty do ich polskich tłumaczeń:",
        },
      ];

      for (const template of exerciseTemplates) {
        await storage.createExercise({
          lessonId: lesson.id,
          type: template.type,
          question: template.question,
          isCompleted: false,
        });
      }

      res.json({ lessonId: lesson.id });
    } catch (error) {
      console.error("Error generating lesson:", error);
      res.status(500).json({ message: "Failed to generate lesson" });
    }
  });

  // Get all lessons
  app.get("/api/lessons", async (req, res) => {
    try {
      const lessons = await storage.getAllLessons();
      res.json(lessons);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  // Get lesson by ID with exercises
  app.get("/api/lessons/:id", async (req, res) => {
    try {
      const lesson = await storage.getLesson(req.params.id);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      console.error("Error fetching lesson:", error);
      res.status(500).json({ message: "Failed to fetch lesson" });
    }
  });

  // Submit exercise answer for AI evaluation
  app.post("/api/exercises/:id/submit", async (req, res) => {
    try {
      const { userAnswer } = req.body;
      const exerciseId = req.params.id;

      if (!userAnswer || typeof userAnswer !== 'string') {
        return res.status(400).json({ message: "User answer is required" });
      }

      // Get exercise details
      const exercise = await storage.getExercise(exerciseId);
      
      if (!exercise) {
        return res.status(404).json({ message: "Exercise not found" });
      }

      // Get lesson for context
      const lesson = await storage.getLesson(exercise.lessonId);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      let evaluation;
      
      // Handle matching exercises without AI evaluation (predetermined answers)
      if (exercise.type === "english_synonym_matching") {
        evaluation = evaluateSynonymMatching(userAnswer, lesson.synonymSynonyms);
      } else if (exercise.type === "english_polish_matching") {
        evaluation = evaluatePolishMatching(userAnswer, lesson.synonymTranslations);
      } else {
        // Use AI evaluation for other exercise types
        evaluation = await evaluateExercise(
          exercise.type,
          exercise.question,
          userAnswer,
          lesson.polishText
        );
      }

      // Update exercise with AI feedback
      const updatedExercise = await storage.updateExercise(exerciseId, {
        userAnswer,
        aiScore: evaluation.score,
        aiFeedback: evaluation.feedback,
        isCompleted: true,
        completedAt: new Date(),
      });

      // Update lesson progress - only count if this exercise wasn't already completed
      const wasAlreadyCompleted = lesson.exercises.find(ex => ex.id === exerciseId)?.isCompleted;
      if (!wasAlreadyCompleted) {
        const completedCount = lesson.exercises.filter(ex => ex.isCompleted).length + 1;
        await storage.updateLessonProgress(lesson.id, completedCount);
      }

      res.json({
        score: evaluation.score,
        feedback: evaluation.feedback,
      });
    } catch (error) {
      console.error("Error evaluating exercise:", error);
      res.status(500).json({ message: "Failed to evaluate exercise" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
