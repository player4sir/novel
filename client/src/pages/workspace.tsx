import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { ChapterSidebar } from "@/components/chapter-sidebar";
import { ChapterEditor } from "@/components/chapter-editor";
import { AiAssistant } from "@/components/ai-assistant";
import { SettingsPanel } from "@/components/settings-panel";
import { ModelSwitcher } from "@/components/model-switcher";
import {
  ArrowLeft,
  Save,
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
  Settings
} from "lucide-react";
import { Project, Chapter } from "@shared/schema";

export default function Workspace() {
  const { projectId } = useParams();
  const [, setLocation] = useLocation();
  const [activeChapterId, setActiveChapterId] = useState<string | undefined>();
  const [showAssistant, setShowAssistant] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [chapterContent, setChapterContent] = useState("");
  const [selectedModel, setSelectedModel] = useState("deepseek-chat");

  const { data: project } = useQuery<Project>({
    queryKey: ["/api/projects", projectId],
  });

  const { data: activeChapter } = useQuery<Chapter | undefined>({
    queryKey: activeChapterId ? ["/api/chapters", activeChapterId] : undefined,
    enabled: !!activeChapterId,
  });

  // 加载章节内容
  useEffect(() => {
    if (activeChapter) {
      setChapterContent(activeChapter.content);
    }
  }, [activeChapter]);

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!activeChapterId) return;

    setIsSaving(true);
    try {
      const response = await fetch(`/api/chapters/${activeChapterId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: chapterContent }),
      });

      if (!response.ok) throw new Error("保存失败");

      // 刷新章节数据
      queryClient.invalidateQueries({ queryKey: ["/api/chapters", activeChapterId] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "chapters"] });
    } catch (error) {
      console.error("Save error:", error);
      alert("保存失败,请重试");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateChapter = async () => {
    if (!projectId) return;

    try {
      // Backend will auto-assign orderIndex
      const response = await fetch("/api/chapters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          title: "新章节",
          content: "",
          status: "draft",
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "创建失败");
      }

      const newChapter = await response.json();
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "chapters"] });
      setActiveChapterId(newChapter.id);
      setChapterContent("");
    } catch (error: any) {
      console.error("Create chapter error:", error);
      alert(`创建章节失败: ${error.message}`);
    }
  };

  const handleAiRequest = (mode: string, selectedText?: string) => {
    // TODO: 实现流式AI生成
    console.log("AI Request:", mode, selectedText);
    alert(`AI功能开发中: ${mode}`);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Bar */}
      <header className="h-14 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            data-testid="button-back-to-projects"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-sm">{project?.title || "加载中..."}</h1>
              <p className="text-xs text-muted-foreground">
                {activeChapter?.title || "选择章节"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ModelSwitcher value={selectedModel} onChange={setSelectedModel} />
          
          <div className="w-px h-6 bg-border" />
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(!showSettings)}
            data-testid="button-toggle-settings"
          >
            <Settings className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowAssistant(!showAssistant)}
            data-testid="button-toggle-assistant"
          >
            {showAssistant ? (
              <PanelRightClose className="w-4 h-4" />
            ) : (
              <PanelRightOpen className="w-4 h-4" />
            )}
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={handleSave}
            disabled={!activeChapterId || isSaving}
            className="bg-gradient-to-r from-primary to-purple-600"
            data-testid="button-save-chapter"
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? "保存中..." : "保存"}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chapter Sidebar */}
        {projectId && (
          <ChapterSidebar
            projectId={projectId}
            activeChapterId={activeChapterId}
            onChapterSelect={setActiveChapterId}
            onCreateChapter={handleCreateChapter}
          />
        )}

        {/* Editor */}
        <div className="flex-1 overflow-hidden">
          {activeChapterId ? (
            <ChapterEditor
              content={chapterContent}
              onChange={setChapterContent}
              onAiRequest={handleAiRequest}
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 rounded-2xl bg-card border border-card-border flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-muted-foreground" />
                </div>
                <h2 className="text-xl font-semibold mb-2">开始创作</h2>
                <p className="text-muted-foreground mb-6">
                  创建或选择一个章节,开始你的AI辅助创作之旅
                </p>
                <Button
                  variant="default"
                  className="bg-gradient-to-r from-primary to-purple-600"
                  onClick={handleCreateChapter}
                  data-testid="button-create-chapter-prompt"
                >
                  创建第一章
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right Panels */}
        {showSettings && projectId && (
          <SettingsPanel projectId={projectId} />
        )}
        
        {showAssistant && (
          <div className="w-[400px]">
            <AiAssistant
              projectId={projectId}
              chapterId={activeChapterId}
              onClose={() => setShowAssistant(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
