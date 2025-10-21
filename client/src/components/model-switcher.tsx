import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Check, Zap } from "lucide-react";

interface Model {
  id: string;
  name: string;
  description: string;
  available: boolean;
}

const MODELS: Model[] = [
  {
    id: "deepseek-chat",
    name: "DeepSeek Chat",
    description: "V3.2 - 快速且经济",
    available: true,
  },
  {
    id: "deepseek-reasoner",
    name: "DeepSeek Reasoner",
    description: "R1 - 复杂推理",
    available: true,
  },
  {
    id: "gpt-5",
    name: "GPT-5",
    description: "OpenAI 最新模型",
    available: false,
  },
  {
    id: "claude-sonnet-4",
    name: "Claude Sonnet 4",
    description: "Anthropic 最新模型",
    available: false,
  },
];

interface ModelSwitcherProps {
  value?: string;
  onChange?: (modelId: string) => void;
}

export function ModelSwitcher({ value = "deepseek-chat", onChange }: ModelSwitcherProps) {
  const [selectedModel, setSelectedModel] = useState(value);

  const currentModel = MODELS.find(m => m.id === selectedModel);

  const handleSelect = (modelId: string) => {
    setSelectedModel(modelId);
    onChange?.(modelId);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="gap-2"
          data-testid="button-model-switcher"
        >
          <Zap className="w-4 h-4 text-primary" />
          <span className="font-medium">{currentModel?.name || "选择模型"}</span>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[280px]">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          AI 模型
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {MODELS.map((model) => (
          <DropdownMenuItem
            key={model.id}
            onClick={() => model.available && handleSelect(model.id)}
            disabled={!model.available}
            className="flex items-start gap-3 py-3"
            data-testid={`model-option-${model.id}`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm">{model.name}</span>
                {!model.available && (
                  <Badge variant="secondary" className="text-xs">未配置</Badge>
                )}
                {model.available && selectedModel === model.id && (
                  <Check className="w-3 h-3 text-primary" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">{model.description}</p>
            </div>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-xs text-muted-foreground justify-center">
          在设置中配置更多模型
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
