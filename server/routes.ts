import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiService } from "./ai";
import { insertProjectSchema, insertChapterSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // ==================== Projects ====================
  
  // Get all projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get single project
  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create project
  app.post("/api/projects", async (req, res) => {
    try {
      const data = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(data);
      res.status(201).json(project);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update project
  app.patch("/api/projects/:id", async (req, res) => {
    try {
      // Validate with partial schema
      const updateSchema = insertProjectSchema.partial().pick({
        title: true,
        genre: true,
        description: true,
      });
      const updateData = updateSchema.parse(req.body);

      const project = await storage.updateProject(req.params.id, updateData);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Delete project
  app.delete("/api/projects/:id", async (req, res) => {
    try {
      await storage.deleteProject(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== Chapters ====================
  
  // Get chapters for a project
  app.get("/api/projects/:projectId/chapters", async (req, res) => {
    try {
      const chapters = await storage.getChaptersByProject(req.params.projectId);
      res.json(chapters);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get single chapter
  app.get("/api/chapters/:id", async (req, res) => {
    try {
      const chapter = await storage.getChapter(req.params.id);
      if (!chapter) {
        return res.status(404).json({ error: "Chapter not found" });
      }
      res.json(chapter);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create chapter
  app.post("/api/chapters", async (req, res) => {
    try {
      const data = insertChapterSchema.parse(req.body);
      const chapter = await storage.createChapter(data);
      res.status(201).json(chapter);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update chapter
  app.patch("/api/chapters/:id", async (req, res) => {
    try {
      // Validate with partial schema
      const updateSchema = insertChapterSchema.partial().pick({
        title: true,
        content: true,
        status: true,
        orderIndex: true,
      });
      const updateData = updateSchema.parse(req.body);

      const chapter = await storage.updateChapter(req.params.id, updateData);
      if (!chapter) {
        return res.status(404).json({ error: "Chapter not found" });
      }
      res.json(chapter);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Delete chapter
  app.delete("/api/chapters/:id", async (req, res) => {
    try {
      await storage.deleteChapter(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== AI Generation ====================
  
  // Generate AI content (streaming)
  app.post("/api/ai/generate-stream", async (req, res) => {
    try {
      const { prompt, mode, context, selectedText, model } = req.body;

      // Set headers for SSE (Server-Sent Events)
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const stream = aiService.generateStream(prompt, {
        mode,
        context,
        selectedText,
        model,
      });

      for await (const chunk of stream) {
        res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error: any) {
      console.error("AI generation error:", error);
      res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
      res.end();
    }
  });

  // Generate AI content (non-streaming)
  app.post("/api/ai/generate", async (req, res) => {
    try {
      const { prompt, mode, context, selectedText, model } = req.body;

      const result = await aiService.generate(prompt, {
        mode,
        context,
        selectedText,
        model,
      });

      res.json({ content: result });
    } catch (error: any) {
      console.error("AI generation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // AI chat for project creation
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { messages, model = "deepseek-chat" } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Invalid messages format" });
      }

      const lastMessage = messages[messages.length - 1];
      if (!lastMessage || lastMessage.role !== "user") {
        return res.status(400).json({ error: "Last message must be from user" });
      }

      const result = await aiService.generate(lastMessage.content, {
        mode: "chat",
        model,
      });

      res.json({ content: result });
    } catch (error: any) {
      console.error("AI chat error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== Settings Extraction ====================
  
  // Get settings for a project
  app.get("/api/projects/:projectId/settings", async (req, res) => {
    try {
      const settings = await storage.getSettingsByProject(req.params.projectId);
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Extract settings from chapter
  app.post("/api/chapters/:chapterId/extract-settings", async (req, res) => {
    try {
      const chapter = await storage.getChapter(req.params.chapterId);
      if (!chapter) {
        return res.status(404).json({ error: "Chapter not found" });
      }

      const extracted = await aiService.extractSettings(chapter.content);

      // Save extracted settings
      const savedSettings = [];

      for (const char of extracted.characters) {
        const setting = await storage.createSetting({
          projectId: chapter.projectId,
          type: "character",
          name: char.name,
          description: char.description,
          metadata: char.metadata,
          extractedFrom: chapter.id,
        });
        savedSettings.push(setting);
      }

      for (const world of extracted.worldview) {
        const setting = await storage.createSetting({
          projectId: chapter.projectId,
          type: "worldview",
          name: world.name,
          description: world.description,
          metadata: world.metadata,
          extractedFrom: chapter.id,
        });
        savedSettings.push(setting);
      }

      for (const plot of extracted.plots) {
        const setting = await storage.createSetting({
          projectId: chapter.projectId,
          type: "plot",
          name: plot.name,
          description: plot.description,
          metadata: plot.metadata,
          extractedFrom: chapter.id,
        });
        savedSettings.push(setting);
      }

      res.json({
        extracted,
        saved: savedSettings,
      });
    } catch (error: any) {
      console.error("Settings extraction error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Delete setting
  app.delete("/api/settings/:id", async (req, res) => {
    try {
      await storage.deleteSetting(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== AI Conversations ====================
  
  // Get conversations for a project
  app.get("/api/projects/:projectId/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversationsByProject(req.params.projectId);
      res.json(conversations);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Save conversation
  app.post("/api/conversations", async (req, res) => {
    try {
      const { projectId, chapterId, messages, modelUsed, mode } = req.body;
      
      const conversation = await storage.createConversation({
        projectId,
        chapterId: chapterId || null,
        messages,
        modelUsed,
        mode: mode || null,
      });

      res.status(201).json(conversation);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
