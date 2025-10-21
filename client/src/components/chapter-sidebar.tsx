import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Plus,
  MoreVertical,
  Circle,
  CheckCircle2,
  Edit3
} from "lucide-react";
import { Chapter } from "@shared/schema";

interface ChapterSidebarProps {
  projectId: string;
  activeChapterId?: string;
  onChapterSelect?: (chapterId: string) => void;
  onCreateChapter?: () => void;
}

export function ChapterSidebar({
  projectId,
  activeChapterId,
  onChapterSelect,
  onCreateChapter
}: ChapterSidebarProps) {
  const { data: chapters, isLoading } = useQuery<Chapter[]>({
    queryKey: ["/api/projects", projectId, "chapters"],
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-3 h-3 text-green-500" />;
      case "writing":
        return <Edit3 className="w-3 h-3 text-primary" />;
      default:
        return <Circle className="w-3 h-3 text-muted-foreground" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "已完成";
      case "writing":
        return "创作中";
      default:
        return "草稿";
    }
  };

  return (
    <div className="w-[280px] h-full bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm text-sidebar-foreground">章节目录</h3>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onCreateChapter}
            data-testid="button-create-chapter"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        {chapters && chapters.length > 0 && (
          <div className="text-xs text-muted-foreground">
            共 {chapters.length} 章 • {chapters.reduce((sum, ch) => sum + ch.wordCount, 0).toLocaleString()} 字
          </div>
        )}
      </div>

      {/* Chapters List */}
      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="p-4 text-sm text-muted-foreground text-center">
            加载中...
          </div>
        ) : !chapters || chapters.length === 0 ? (
          <div className="p-6 text-center">
            <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-3">还没有章节</p>
            <Button
              variant="outline"
              size="sm"
              onClick={onCreateChapter}
              data-testid="button-create-first-chapter"
            >
              <Plus className="w-3 h-3 mr-1" />
              创建第一章
            </Button>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {chapters.map((chapter, index) => (
              <button
                key={chapter.id}
                onClick={() => onChapterSelect?.(chapter.id)}
                className={`w-full text-left p-3 rounded-lg transition-all hover-elevate ${
                  activeChapterId === chapter.id
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground"
                }`}
                data-testid={`chapter-item-${chapter.id}`}
              >
                <div className="flex items-start gap-2 mb-1">
                  <span className="text-xs text-muted-foreground font-mono mt-0.5">
                    {(index + 1).toString().padStart(2, "0")}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate mb-1">
                      {chapter.title}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {getStatusIcon(chapter.status)}
                      <span>{getStatusLabel(chapter.status)}</span>
                      <span>•</span>
                      <span>{chapter.wordCount} 字</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
