import { useState } from "react";
import { Copy, Check, Terminal, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CATEGORY_LABELS, TOOL_COMMANDS, type MirrorCategory } from "@/lib/mirrors";

interface ToolGuideProps {
  category: MirrorCategory;
}

export function ToolGuide({ category }: ToolGuideProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  if (category === "general") {
    return (
      <div className="space-y-4">
        <Alert className="glass border-l-4 border-l-primary">
          <Info className="h-4 w-4 shrink-0" />
          <AlertDescription className="text-sm leading-relaxed">
            通用镜像站适合多种用途。选择延迟最低、速度最快的镜像，然后在各工具配置中替换对应的域名即可。
          </AlertDescription>
        </Alert>
        <p className="text-sm text-muted-foreground">
          点击下方各工具标签，查看对应的配置命令。
        </p>
      </div>
    );
  }

  const cmds = TOOL_COMMANDS[category];
  if (!cmds || (!cmds.detect && !cmds.config)) return null;

  return (
    <div className="space-y-4">
      <Alert className="glass border-l-4 border-l-primary">
        <Info className="h-4 w-4 shrink-0" />
        <AlertDescription className="text-sm leading-relaxed">
          浏览器无法直接检测本机是否安装了 {CATEGORY_LABELS[category]}。请复制下方命令到终端执行，或参考配置命令切换镜像源。
        </AlertDescription>
      </Alert>

      <Accordion type="single" collapsible defaultValue="detect" className="space-y-2">
        <AccordionItem value="detect" className="glass rounded-lg border-0 px-4 overflow-hidden">
          <AccordionTrigger className="text-sm hover:no-underline py-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-muted-foreground" />
              <span>检测是否安装 {CATEGORY_LABELS[category]}</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="relative group pb-2">
              <pre className="bg-slate-950 text-slate-50 p-3 rounded-lg text-xs overflow-x-auto font-mono leading-relaxed">
                <code>{cmds.detect}</code>
              </pre>
              <Button
                size="sm"
                variant="ghost"
                className="absolute top-2 right-2 h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleCopy(cmds.detect, "detect")}
              >
                {copied === "detect" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="config" className="glass rounded-lg border-0 px-4 overflow-hidden">
          <AccordionTrigger className="text-sm hover:no-underline py-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-muted-foreground" />
              <span>配置 {CATEGORY_LABELS[category]} 镜像源</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="relative group pb-2">
              <pre className="bg-slate-950 text-slate-50 p-3 rounded-lg text-xs overflow-x-auto font-mono leading-relaxed">
                <code>{cmds.config}</code>
              </pre>
              <Button
                size="sm"
                variant="ghost"
                className="absolute top-2 right-2 h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleCopy(cmds.config, "config")}
              >
                {copied === "config" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
