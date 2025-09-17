import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  polishText: text("polish_text").notNull(),
  englishVariants: jsonb("english_variants").notNull().$type<string[]>(),
  dialogue: jsonb("dialogue").notNull().$type<{speaker: string, message: string}[]>(),
  synonymSynonyms: jsonb("synonym_synonyms").notNull().$type<{english: string, synonym: string}[]>(),
  synonymTranslations: jsonb("synonym_translations").notNull().$type<{english: string, polish: string}[]>(),
  expressions: jsonb("expressions").notNull().$type<{original: string, alternative: string}[]>(),
  translationPhrases: jsonb("translation_phrases").notNull().$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedExercises: integer("completed_exercises").default(0).notNull(),
  totalExercises: integer("total_exercises").default(5).notNull(),
  isCompleted: boolean("is_completed").default(false).notNull(),
});

export const exercises = pgTable("exercises", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lessonId: varchar("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
  type: varchar("type").notNull(), // "translation", "professional_writing", "synonym_matching", "essay"
  question: text("question").notNull(),
  userAnswer: text("user_answer"),
  aiScore: integer("ai_score"), // 0-100
  aiFeedback: text("ai_feedback"),
  isCompleted: boolean("is_completed").default(false).notNull(),
  completedAt: timestamp("completed_at"),
});

export const lessonsRelations = relations(lessons, ({ many }) => ({
  exercises: many(exercises),
}));

export const exercisesRelations = relations(exercises, ({ one }) => ({
  lesson: one(lessons, {
    fields: [exercises.lessonId],
    references: [lessons.id],
  }),
}));

export const insertLessonSchema = createInsertSchema(lessons).omit({
  id: true,
  createdAt: true,
  completedExercises: true,
  totalExercises: true,
  isCompleted: true,
});

export const insertExerciseSchema = createInsertSchema(exercises).omit({
  id: true,
  completedAt: true,
});

export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type Lesson = typeof lessons.$inferSelect;
export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type Exercise = typeof exercises.$inferSelect;

export type LessonWithExercises = Lesson & {
  exercises: Exercise[];
};

// Remove users table as it's not needed for this application
