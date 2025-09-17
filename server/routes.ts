import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLessonSchema, insertExerciseSchema } from "@shared/schema";
import { generateLessonContent, evaluateExercise } from "./openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // Generate lesson from Polish text
  app.post("/api/lessons/generate", async (req, res) => {
    try {
      const { polishText } = req.body;
      
      if (!polishText || typeof polishText !== 'string') {
        return res.status(400).json({ message: "Polish text is required" });
      }

      // Generate lesson content using OpenAI
      const lessonContent = await generateLessonContent(polishText);
      
      // Create lesson in database
      const lesson = await storage.createLesson({
        title: lessonContent.title,
        polishText: polishText,
        englishVariants: lessonContent.englishVariants,
        dialogue: lessonContent.dialogue,
        synonyms: lessonContent.synonyms,
        translationPhrases: lessonContent.translationPhrases,
      });

      // Create exercises for this lesson
      const exerciseTemplates = [
        {
          type: "translation",
          question: `Przetłumacz poniższe zwroty na angielski:\n\n${lessonContent.translationPhrases.map((phrase, i) => `${i + 1}. ${phrase}`).join('\n')}`,
        },
        {
          type: "professional_writing",
          question: `Napisz profesjonalny i stanowczy tekst wyrażający: "${polishText}"`,
        },
        {
          type: "synonym_matching",
          question: "Połącz wyrażenia z ich synonimami:",
        },
        {
          type: "essay",
          question: `Napisz wypracowanie (maksymalnie 2000 znaków) związane z tematem: "${lessonContent.title}"`,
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

      // Evaluate answer using AI
      const evaluation = await evaluateExercise(
        exercise.type,
        exercise.question,
        userAnswer,
        lesson.polishText
      );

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
