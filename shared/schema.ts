import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Projects table - 小说项目
export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  genre: text("genre"), // 玄幻、都市、科幻等
  description: text("description"), // AI生成的项目简介
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Chapters table - 章节
export const chapters = pgTable("chapters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull().default(""),
  orderIndex: integer("order_index").notNull(),
  status: text("status").notNull().default("draft"), // draft, writing, completed
  wordCount: integer("word_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// AI Conversations - AI对话历史
export const aiConversations = pgTable("ai_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  chapterId: varchar("chapter_id").references(() => chapters.id, { onDelete: "cascade" }),
  messages: jsonb("messages").notNull().$type<Array<{ role: string; content: string }>>(),
  modelUsed: text("model_used").notNull(), // deepseek-chat, gpt-5, claude-sonnet-4等
  mode: text("mode"), // continue, rewrite, expand, dialogue, scene, action等
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Extracted Settings - AI自动提取的设定
export const extractedSettings = pgTable("extracted_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // character, worldview, plot, item等
  name: text("name").notNull(),
  description: text("description").notNull(),
  metadata: jsonb("metadata").$type<Record<string, any>>(), // 额外信息(性格、能力、关系等)
  extractedFrom: varchar("extracted_from"), // 从哪个章节提取的
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const projectsRelations = relations(projects, ({ many }) => ({
  chapters: many(chapters),
  conversations: many(aiConversations),
  settings: many(extractedSettings),
}));

export const chaptersRelations = relations(chapters, ({ one, many }) => ({
  project: one(projects, {
    fields: [chapters.projectId],
    references: [projects.id],
  }),
  conversations: many(aiConversations),
}));

export const aiConversationsRelations = relations(aiConversations, ({ one }) => ({
  project: one(projects, {
    fields: [aiConversations.projectId],
    references: [projects.id],
  }),
  chapter: one(chapters, {
    fields: [aiConversations.chapterId],
    references: [chapters.id],
  }),
}));

export const extractedSettingsRelations = relations(extractedSettings, ({ one }) => ({
  project: one(projects, {
    fields: [extractedSettings.projectId],
    references: [projects.id],
  }),
}));

// Insert Schemas
export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChapterSchema = createInsertSchema(chapters)
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
    wordCount: true, // Backend auto-calculates
  })
  .extend({
    orderIndex: z.number().optional(), // Backend will auto-assign if not provided
  });

export const insertAiConversationSchema = createInsertSchema(aiConversations).omit({
  id: true,
  createdAt: true,
});

export const insertExtractedSettingSchema = createInsertSchema(extractedSettings).omit({
  id: true,
  createdAt: true,
});

// Types
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Chapter = typeof chapters.$inferSelect;
export type InsertChapter = z.infer<typeof insertChapterSchema>;

export type AiConversation = typeof aiConversations.$inferSelect;
export type InsertAiConversation = z.infer<typeof insertAiConversationSchema>;

export type ExtractedSetting = typeof extractedSettings.$inferSelect;
export type InsertExtractedSetting = z.infer<typeof insertExtractedSettingSchema>;
