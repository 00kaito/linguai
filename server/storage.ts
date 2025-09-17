import { 
  lessons, 
  exercises, 
  type Lesson, 
  type InsertLesson, 
  type Exercise, 
  type InsertExercise,
  type LessonWithExercises 
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Lesson operations
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  getLesson(id: string): Promise<LessonWithExercises | undefined>;
  getAllLessons(): Promise<Lesson[]>;
  updateLessonProgress(lessonId: string, completedExercises: number): Promise<void>;
  
  // Exercise operations
  createExercise(exercise: InsertExercise): Promise<Exercise>;
  getExercise(id: string): Promise<Exercise | undefined>;
  updateExercise(id: string, updates: Partial<Exercise>): Promise<Exercise>;
  getExercisesByLessonId(lessonId: string): Promise<Exercise[]>;
}

export class DatabaseStorage implements IStorage {
  async createLesson(insertLesson: InsertLesson): Promise<Lesson> {
    const [lesson] = await db
      .insert(lessons)
      .values([insertLesson])
      .returning();
    return lesson;
  }

  async getLesson(id: string): Promise<LessonWithExercises | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    if (!lesson) return undefined;

    const lessonExercises = await db
      .select()
      .from(exercises)
      .where(eq(exercises.lessonId, id));

    return {
      ...lesson,
      exercises: lessonExercises,
    };
  }

  async getAllLessons(): Promise<Lesson[]> {
    return await db
      .select()
      .from(lessons)
      .orderBy(desc(lessons.createdAt));
  }

  async updateLessonProgress(lessonId: string, completedExercises: number): Promise<void> {
    // Get the lesson to check totalExercises instead of hardcoding 4
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId));
    const totalExercises = lesson?.totalExercises || 5;
    
    await db
      .update(lessons)
      .set({ 
        completedExercises,
        isCompleted: completedExercises >= totalExercises 
      })
      .where(eq(lessons.id, lessonId));
  }

  async createExercise(insertExercise: InsertExercise): Promise<Exercise> {
    const [exercise] = await db
      .insert(exercises)
      .values([insertExercise])
      .returning();
    return exercise;
  }

  async getExercise(id: string): Promise<Exercise | undefined> {
    const [exercise] = await db.select().from(exercises).where(eq(exercises.id, id));
    return exercise;
  }

  async updateExercise(id: string, updates: Partial<Exercise>): Promise<Exercise> {
    const [exercise] = await db
      .update(exercises)
      .set(updates)
      .where(eq(exercises.id, id))
      .returning();
    return exercise;
  }

  async getExercisesByLessonId(lessonId: string): Promise<Exercise[]> {
    return await db
      .select()
      .from(exercises)
      .where(eq(exercises.lessonId, lessonId));
  }
}

export const storage = new DatabaseStorage();
