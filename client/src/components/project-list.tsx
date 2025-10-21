import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Plus, 
  Calendar,
  FileText,
  Sparkles 
} from "lucide-react";
import { Project } from "@shared/schema";

export function ProjectList() {
  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">加载项目中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">AI小说创作工作台</h1>
              <p className="text-sm text-muted-foreground">开始你的创作之旅</p>
            </div>
          </div>
          
          <Link href="/create">
            <Button 
              size="default" 
              className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
              data-testid="button-create-project"
            >
              <Plus className="w-4 h-4 mr-2" />
              新建项目
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {!projects || projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-6">
            <div className="w-24 h-24 rounded-2xl bg-card border border-card-border flex items-center justify-center">
              <BookOpen className="w-12 h-12 text-muted-foreground" />
            </div>
            <div className="text-center max-w-md">
              <h2 className="text-2xl font-semibold mb-2">开始创作你的第一部小说</h2>
              <p className="text-muted-foreground mb-6">
                与AI对话,描述你的小说构想,AI会帮你自动生成项目框架和初始设定
              </p>
              <Link href="/create">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-primary to-purple-600"
                  data-testid="button-create-first-project"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  创建第一个项目
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Link 
                key={project.id} 
                href={`/project/${project.id}`}
              >
                <Card 
                  className="hover-elevate active-elevate-2 transition-all cursor-pointer h-full"
                  data-testid={`card-project-${project.id}`}
                >
                  <div className="p-6 flex flex-col gap-4 h-full">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold mb-1 truncate">
                          {project.title}
                        </h3>
                        {project.genre && (
                          <Badge 
                            variant="secondary" 
                            className="text-xs"
                            data-testid={`badge-genre-${project.id}`}
                          >
                            {project.genre}
                          </Badge>
                        )}
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-primary" />
                      </div>
                    </div>

                    {project.description && (
                      <p className="text-sm text-muted-foreground line-clamp-3 flex-1">
                        {project.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>
                          {new Date(project.createdAt).toLocaleDateString('zh-CN')}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        <span>0 章节</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
