// DeepSeek AI integration - OpenAI-compatible API
import OpenAI from "openai";

// DeepSeek API is OpenAI-compatible, just change the baseURL
const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

export interface AiGenerateOptions {
  model?: string;
  mode?: "continue" | "rewrite" | "expand" | "dialogue" | "scene" | "action" | "chat";
  context?: string;
  selectedText?: string;
  systemPrompt?: string;
  maxTokens?: number;
}

export class AiService {
  /**
   * Generate streaming response from AI
   */
  async *generateStream(
    prompt: string,
    options: AiGenerateOptions = {}
  ): AsyncGenerator<string, void, unknown> {
    const {
      model = "deepseek-chat",
      mode = "continue",
      context = "",
      selectedText = "",
      systemPrompt = this.getSystemPrompt(mode),
      maxTokens = 2000,
    } = options;

    const userMessage = this.buildPrompt(prompt, mode, context, selectedText);

    const stream = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      stream: true,
      max_tokens: maxTokens,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      if (content) {
        yield content;
      }
    }
  }

  /**
   * Generate non-streaming response from AI
   */
  async generate(
    prompt: string,
    options: AiGenerateOptions = {}
  ): Promise<string> {
    const {
      model = "deepseek-chat",
      mode = "chat",
      context = "",
      selectedText = "",
      systemPrompt = this.getSystemPrompt(mode),
      maxTokens = 2000,
    } = options;

    const userMessage = this.buildPrompt(prompt, mode, context, selectedText);

    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      max_tokens: maxTokens,
    });

    return response.choices[0]?.message?.content || "";
  }

  /**
   * Extract settings from chapter content
   */
  async extractSettings(content: string): Promise<{
    characters: Array<{ name: string; description: string; metadata: any }>;
    worldview: Array<{ name: string; description: string; metadata: any }>;
    plots: Array<{ name: string; description: string; metadata: any }>;
  }> {
    const prompt = `分析以下小说内容,提取关键信息:

内容:
${content}

请提取:
1. 人物: 姓名、性格特征、能力特点
2. 世界观: 力量体系、规则设定、重要概念
3. 情节: 重要事件、伏笔、转折点

以JSON格式返回,格式如下:
{
  "characters": [{"name": "...", "description": "...", "metadata": {...}}],
  "worldview": [{"name": "...", "description": "...", "metadata": {...}}],
  "plots": [{"name": "...", "description": "...", "metadata": {...}}]
}`;

    try {
      const response = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          {
            role: "system",
            content: "你是一个专业的小说分析助手,擅长提取小说中的人物、世界观和情节设定。返回JSON格式。"
          },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000,
      });

      const result = JSON.parse(response.choices[0]?.message?.content || "{}");
      return {
        characters: result.characters || [],
        worldview: result.worldview || [],
        plots: result.plots || [],
      };
    } catch (error) {
      console.error("Failed to extract settings:", error);
      return { characters: [], worldview: [], plots: [] };
    }
  }

  /**
   * Build prompt based on mode
   */
  private buildPrompt(
    userInput: string,
    mode: string,
    context: string,
    selectedText: string
  ): string {
    switch (mode) {
      case "continue":
        return `基于以下上下文,继续创作:\n\n上下文:\n${context}\n\n请自然流畅地续写下去。`;
      
      case "rewrite":
        return `请改写以下文字,保持意思不变但表达更生动:\n\n原文:\n${selectedText}`;
      
      case "expand":
        return `请扩写以下内容,增加细节描写和情感渲染:\n\n原文:\n${selectedText}\n\n上下文:\n${context}`;
      
      case "dialogue":
        return `基于以下场景,生成符合人物性格的对话:\n\n场景:\n${selectedText || userInput}\n\n上下文:\n${context}`;
      
      case "scene":
        return `为以下场景创作详细的环境和氛围描写:\n\n场景:\n${selectedText || userInput}\n\n上下文:\n${context}`;
      
      case "action":
        return `描写以下动作场面,要生动紧张:\n\n场景:\n${selectedText || userInput}\n\n上下文:\n${context}`;
      
      default:
        return userInput;
    }
  }

  /**
   * Get system prompt based on mode
   */
  private getSystemPrompt(mode: string): string {
    const basePrompt = "你是一个专业的网络小说创作AI助手,擅长各种类型的小说创作。";
    
    switch (mode) {
      case "continue":
        return basePrompt + "你的任务是自然流畅地续写小说内容,保持前文风格,推进情节发展。";
      
      case "rewrite":
        return basePrompt + "你的任务是改写文字,使表达更生动,文笔更优美,同时保持原意。";
      
      case "expand":
        return basePrompt + "你的任务是扩写内容,增加细节描写、心理活动和环境渲染,让内容更丰富。";
      
      case "dialogue":
        return basePrompt + "你的任务是生成符合人物性格的自然对话,要有冲突和张力。";
      
      case "scene":
        return basePrompt + "你的任务是进行场景描写,要细腻生动,营造氛围感。";
      
      case "action":
        return basePrompt + "你的任务是描写动作场面,要节奏紧凑,画面感强。";
      
      default:
        return basePrompt + "根据用户需求提供帮助。";
    }
  }

  /**
   * Smart context extraction - get relevant content for AI
   */
  extractRelevantContext(
    allContent: string,
    currentPosition: number,
    maxTokens: number = 3000
  ): string {
    // 简单实现:取当前位置前的最后N个字符
    // 实际可以更智能,比如提取关键情节、人物出场等
    const targetLength = maxTokens * 2; // 估算,中文约2字符/token
    const start = Math.max(0, currentPosition - targetLength);
    return allContent.substring(start, currentPosition);
  }
}

export const aiService = new AiService();
