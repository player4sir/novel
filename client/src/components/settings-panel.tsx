import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User,
  Globe,
  Lightbulb,
  Sparkles
} from "lucide-react";
import { ExtractedSetting } from "@shared/schema";

interface SettingsPanelProps {
  projectId: string;
}

export function SettingsPanel({ projectId }: SettingsPanelProps) {
  const { data: settings, isLoading } = useQuery<ExtractedSetting[]>({
    queryKey: ["/api/projects", projectId, "settings"],
  });

  const characters = settings?.filter(s => s.type === "character") || [];
  const worldview = settings?.filter(s => s.type === "worldview") || [];
  const plots = settings?.filter(s => s.type === "plot") || [];

  const renderSettingCard = (setting: ExtractedSetting) => (
    <Card
      key={setting.id}
      className="p-4 hover-elevate transition-all"
      data-testid={`setting-card-${setting.id}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="font-semibold text-sm">{setting.name}</h4>
        <Badge variant="secondary" className="text-xs flex-shrink-0">
          {setting.type === "character" ? "人物" : setting.type === "worldview" ? "世界观" : "情节"}
        </Badge>
      </div>
      <p className="text-sm text-muted-foreground line-clamp-3 mb-2">
        {setting.description}
      </p>
      {setting.metadata && Object.keys(setting.metadata).length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {Object.entries(setting.metadata).slice(0, 3).map(([key, value]) => (
            <Badge key={key} variant="outline" className="text-xs">
              {key}: {String(value)}
            </Badge>
          ))}
        </div>
      )}
    </Card>
  );

  return (
    <div className="w-[320px] h-full bg-card border-l border-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm">AI提取的设定</h3>
        </div>
        <p className="text-xs text-muted-foreground">
          从已写内容自动提取
        </p>
      </div>

      {/* Content */}
      <Tabs defaultValue="characters" className="flex-1 flex flex-col">
        <TabsList className="mx-4 mt-4">
          <TabsTrigger value="characters" className="flex-1" data-testid="tab-characters">
            <User className="w-3 h-3 mr-1" />
            人物
          </TabsTrigger>
          <TabsTrigger value="worldview" className="flex-1" data-testid="tab-worldview">
            <Globe className="w-3 h-3 mr-1" />
            世界观
          </TabsTrigger>
          <TabsTrigger value="plots" className="flex-1" data-testid="tab-plots">
            <Lightbulb className="w-3 h-3 mr-1" />
            情节
          </TabsTrigger>
        </TabsList>

        <TabsContent value="characters" className="flex-1 m-0">
          <ScrollArea className="h-full px-4 py-4">
            {isLoading ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                加载中...
              </div>
            ) : characters.length === 0 ? (
              <div className="text-center py-12">
                <User className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">
                  开始写作后,AI会自动提取人物设定
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {characters.map(renderSettingCard)}
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="worldview" className="flex-1 m-0">
          <ScrollArea className="h-full px-4 py-4">
            {isLoading ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                加载中...
              </div>
            ) : worldview.length === 0 ? (
              <div className="text-center py-12">
                <Globe className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">
                  开始写作后,AI会自动提取世界观设定
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {worldview.map(renderSettingCard)}
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="plots" className="flex-1 m-0">
          <ScrollArea className="h-full px-4 py-4">
            {isLoading ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                加载中...
              </div>
            ) : plots.length === 0 ? (
              <div className="text-center py-12">
                <Lightbulb className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">
                  开始写作后,AI会自动提取重要情节
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {plots.map(renderSettingCard)}
              </div>
            )}
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
