// Reference: javascript_database blueprint
import { 
  projects, 
  chapters, 
  aiConversations,
  extractedSettings,
  type Project, 
  type InsertProject,
  type Chapter,
  type InsertChapter,
  type AiConversation,
  type InsertAiConversation,
  type ExtractedSetting,
  type InsertExtractedSetting
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Projects
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<void>;

  // Chapters
  getChaptersByProject(projectId: string): Promise<Chapter[]>;
  getChapter(id: string): Promise<Chapter | undefined>;
  createChapter(chapter: InsertChapter): Promise<Chapter>;
  updateChapter(id: string, chapter: Partial<InsertChapter>): Promise<Chapter | undefined>;
  deleteChapter(id: string): Promise<void>;

  // AI Conversations
  getConversationsByProject(projectId: string): Promise<AiConversation[]>;
  createConversation(conversation: InsertAiConversation): Promise<AiConversation>;

  // Extracted Settings
  getSettingsByProject(projectId: string): Promise<ExtractedSetting[]>;
  createSetting(setting: InsertExtractedSetting): Promise<ExtractedSetting>;
  deleteSetting(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Projects
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db
      .insert(projects)
      .values(insertProject)
      .returning();
    return project;
  }

  async updateProject(id: string, updateData: Partial<InsertProject>): Promise<Project | undefined> {
    const [project] = await db
      .update(projects)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return project || undefined;
  }

  async deleteProject(id: string): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Chapters
  async getChaptersByProject(projectId: string): Promise<Chapter[]> {
    return await db
      .select()
      .from(chapters)
      .where(eq(chapters.projectId, projectId))
      .orderBy(chapters.orderIndex);
  }

  async getChapter(id: string): Promise<Chapter | undefined> {
    const [chapter] = await db.select().from(chapters).where(eq(chapters.id, id));
    return chapter || undefined;
  }

  async createChapter(insertChapter: InsertChapter): Promise<Chapter> {
    // 如果没有提供orderIndex,自动计算
    let finalOrderIndex = insertChapter.orderIndex;
    if (finalOrderIndex === undefined) {
      const existingChapters = await this.getChaptersByProject(insertChapter.projectId);
      finalOrderIndex = existingChapters.length;
    }

    // 计算初始字数
    const wordCount = insertChapter.content
      ? insertChapter.content.replace(/[\s\p{P}]/gu, '').length
      : 0;

    const [chapter] = await db
      .insert(chapters)
      .values({
        ...insertChapter,
        orderIndex: finalOrderIndex,
        wordCount,
      })
      .returning();
    return chapter;
  }

  async updateChapter(id: string, updateData: Partial<InsertChapter>): Promise<Chapter | undefined> {
    // 计算字数:中文按字符数,去除标点和空格
    const wordCount = updateData.content !== undefined
      ? updateData.content.replace(/[\s\p{P}]/gu, '').length
      : undefined;
    
    const updatePayload: any = {
      ...updateData,
      updatedAt: new Date(),
    };

    if (wordCount !== undefined) {
      updatePayload.wordCount = wordCount;
    }
    
    const [chapter] = await db
      .update(chapters)
      .set(updatePayload)
      .where(eq(chapters.id, id))
      .returning();
    return chapter || undefined;
  }

  async deleteChapter(id: string): Promise<void> {
    await db.delete(chapters).where(eq(chapters.id, id));
  }

  // AI Conversations
  async getConversationsByProject(projectId: string): Promise<AiConversation[]> {
    return await db
      .select()
      .from(aiConversations)
      .where(eq(aiConversations.projectId, projectId))
      .orderBy(desc(aiConversations.createdAt));
  }

  async createConversation(insertConversation: InsertAiConversation): Promise<AiConversation> {
    const [conversation] = await db
      .insert(aiConversations)
      .values(insertConversation)
      .returning();
    return conversation;
  }

  // Extracted Settings
  async getSettingsByProject(projectId: string): Promise<ExtractedSetting[]> {
    return await db
      .select()
      .from(extractedSettings)
      .where(eq(extractedSettings.projectId, projectId))
      .orderBy(desc(extractedSettings.createdAt));
  }

  async createSetting(insertSetting: InsertExtractedSetting): Promise<ExtractedSetting> {
    const [setting] = await db
      .insert(extractedSettings)
      .values(insertSetting)
      .returning();
    return setting;
  }

  async deleteSetting(id: string): Promise<void> {
    await db.delete(extractedSettings).where(eq(extractedSettings.id, id));
  }
}

export const storage = new DatabaseStorage();
