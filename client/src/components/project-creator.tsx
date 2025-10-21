import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  ArrowLeft, 
  Send, 
  Sparkles,
  Loader2,
  Bot,
  User
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function ProjectCreator() {
  const [, setLocation] = useLocation();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "你好!我是你的AI创作助手。描述一下你想创作的小说吧,比如:\n\n• 题材类型(玄幻、都市、科幻等)\n• 主角设定\n• 核心冲突或故事主线\n• 特殊设定或世界观\n\n我会根据你的描述,自动生成项目框架和初始设定。"
    }
  ]);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const [extractedInfo, setExtractedInfo] = useState<{
    title?: string;
    genre?: string;
    description?: string;
  }>({});

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsGenerating(true);

    try {
      // 调用AI API
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          model: "deepseek-chat"
        }),
      });

      if (!response.ok) throw new Error("AI请求失败");

      const data = await response.json();
      const aiContent = data.content;

      // 提取项目信息
      const extractedTitle = extractTitle(input, aiContent);
      const extractedGenre = extractGenre(input);
      const extractedDesc = extractDescription(input, aiContent);

      setExtractedInfo({
        title: extractedTitle,
        genre: extractedGenre,
        description: extractedDesc,
      });

      const aiResponse: Message = {
        role: "assistant",
        content: aiContent,
      };
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      const errorMessage: Message = {
        role: "assistant",
        content: "抱歉,AI服务暂时遇到问题。请稍后再试。",
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsGenerating(false);
    }
  };

  const extractTitle = (userInput: string, aiResponse: string): string => {
    // 简单提取逻辑,实际可以更智能
    const match = aiResponse.match(/(?:标题|书名|名称)[:：]\s*[《]?([^》\n]+)[》]?/);
    if (match) return match[1];
    return userInput.substring(0, 20) + "...";
  };

  const extractGenre = (text: string): string => {
    if (text.includes("玄幻")) return "玄幻";
    if (text.includes("都市") || text.includes("现代")) return "都市";
    if (text.includes("科幻") || text.includes("未来")) return "科幻";
    if (text.includes("历史") || text.includes("古代")) return "历史";
    if (text.includes("言情") || text.includes("爱情")) return "言情";
    return "未分类";
  };

  const extractDescription = (userInput: string, aiResponse: string): string => {
    return userInput.substring(0, 200);
  };

  const handleCreateProject = async () => {
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: extractedInfo.title || "未命名小说",
          genre: extractedInfo.genre || "未分类",
          description: extractedInfo.description || "",
        }),
      });

      if (!response.ok) throw new Error("创建项目失败");

      const project = await response.json();
      setLocation(`/project/${project.id}`);
    } catch (error) {
      console.error("Failed to create project:", error);
      alert("创建项目失败,请重试");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/")}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <h1 className="text-lg font-semibold">AI项目创建</h1>
            </div>
          </div>

          <Badge variant="secondary" className="gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            DeepSeek在线
          </Badge>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
        <ScrollArea className="flex-1 px-6 py-8" ref={scrollRef}>
          <div className="space-y-6 mb-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-4 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                data-testid={`message-${message.role}-${index}`}
              >
                {message.role === "assistant" && (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-primary-foreground" />
                  </div>
                )}

                <Card
                  className={`max-w-[80%] ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-card"
                  }`}
                >
                  <div className="p-4 whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </div>
                </Card>

                {message.role === "user" && (
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}

            {isGenerating && (
              <div className="flex gap-4 justify-start">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-primary-foreground" />
                </div>
                <Card className="bg-card">
                  <div className="p-4 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    <span className="text-sm text-muted-foreground">AI思考中...</span>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t border-border bg-background/80 backdrop-blur-md sticky bottom-0">
          <div className="max-w-4xl mx-auto px-6 py-4">
            <div className="flex gap-3">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="描述你的小说构想... (Enter发送, Shift+Enter换行)"
                className="resize-none min-h-[60px] bg-background"
                disabled={isGenerating}
                data-testid="input-project-description"
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isGenerating}
                size="icon"
                className="h-[60px] w-[60px] flex-shrink-0 bg-gradient-to-r from-primary to-purple-600"
                data-testid="button-send-message"
              >
                {isGenerating ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
            
            {messages.length > 2 && (
              <div className="mt-4 flex justify-end">
                <Button
                  variant="default"
                  className="bg-gradient-to-r from-primary to-purple-600"
                  data-testid="button-create-project-confirm"
                  onClick={handleCreateProject}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  创建项目并开始写作
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
