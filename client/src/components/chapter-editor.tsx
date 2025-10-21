import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  Wand2, 
  RefreshCw, 
  Maximize2,
  Type,
  Zap,
  MessageSquare,
  Swords
} from "lucide-react";

interface EditorProps {
  content: string;
  onChange: (content: string) => void;
  onAiRequest?: (mode: string, selectedText?: string) => void;
}

export function ChapterEditor({ content, onChange, onAiRequest }: EditorProps) {
  const [selection, setSelection] = useState<{ text: string; rect: DOMRect | null }>({
    text: "",
    rect: null,
  });
  const [isFocusMode, setIsFocusMode] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.textContent !== content) {
      editorRef.current.textContent = content;
    }
  }, [content]);

  const handleSelectionChange = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && sel.toString().trim()) {
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setSelection({ text: sel.toString(), rect });
    } else {
      setSelection({ text: "", rect: null });
    }
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const newContent = e.currentTarget.textContent || "";
    onChange(newContent);
  };

  const modes = [
    { id: "continue", label: "续写", icon: Wand2, description: "继续写下去" },
    { id: "rewrite", label: "改写", icon: RefreshCw, description: "重新表达" },
    { id: "expand", label: "扩写", icon: Maximize2, description: "增加细节" },
    { id: "dialogue", label: "对话", icon: MessageSquare, description: "生成对话" },
    { id: "scene", label: "场景", icon: Type, description: "场景描写" },
    { id: "action", label: "打斗", icon: Swords, description: "动作场面" },
  ];

  return (
    <div className={`relative h-full ${isFocusMode ? "fixed inset-0 z-50 bg-background" : ""}`}>
      {/* Focus Mode Toggle */}
      <div className="absolute top-4 right-4 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsFocusMode(!isFocusMode)}
          data-testid="button-focus-mode"
        >
          <Zap className="w-4 h-4 mr-2" />
          {isFocusMode ? "退出" : "专注"}模式
        </Button>
      </div>

      {/* Editor */}
      <div className="h-full overflow-y-auto px-6 py-12">
        <div className="max-w-[42rem] mx-auto">
          <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            onMouseUp={handleSelectionChange}
            onKeyUp={handleSelectionChange}
            className="font-serif text-lg leading-loose focus:outline-none min-h-[600px] text-foreground"
            data-placeholder="开始创作,或选中文字后使用AI功能..."
            data-testid="editor-content"
            suppressContentEditableWarning
          />
        </div>
      </div>

      {/* AI Suggestion Toolbar */}
      {selection.text && selection.rect && (
        <div
          className="fixed z-50 bg-black/90 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 p-2"
          style={{
            top: `${selection.rect.top - 70}px`,
            left: `${selection.rect.left + selection.rect.width / 2}px`,
            transform: "translateX(-50%)",
          }}
          data-testid="toolbar-ai-suggestions"
        >
          <div className="flex gap-1">
            {modes.map((mode) => (
              <Button
                key={mode.id}
                variant="ghost"
                size="sm"
                className="hover:bg-white/10 text-white gap-2"
                onClick={() => onAiRequest?.(mode.id, selection.text)}
                data-testid={`button-ai-${mode.id}`}
              >
                <mode.icon className="w-4 h-4" />
                {mode.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
