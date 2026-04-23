import { useState } from "react";
import { HelpCircle, ExternalLink, Zap, AlertTriangle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function HelpDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 rounded-full"
          title="使用帮助"
        >
          <HelpCircle className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto glass-strong">
        <DialogHeader>
          <DialogTitle className="font-['Space_Grotesk'] text-lg">
            关于
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 text-sm">
          {/* Why this tool */}
          <section>
            <div className="flex items-center gap-2 mb-2">
              <Info className="h-4 w-4 text-primary" />
              <h3 className="font-semibold font-['Space_Grotesk']">为什么会有这个工具</h3>
            </div>
            <div className="text-muted-foreground leading-relaxed space-y-2">
              <p>
                中国大陆访问海外开源仓库不稳定，VPN 也无法解决跨境带宽瓶颈。国内高校和云厂商建了镜像站来同步这些内容，但镜像站之间速度和稳定性差异很大。
              </p>
              <p className="text-foreground font-medium">
                这个工具帮你实测各镜像节点的延迟与下载速度，找到当前最优源。
              </p>
            </div>
          </section>

          {/* How it works */}
          <section className="pt-3 border-t border-border/50">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-primary" />
              <h3 className="font-semibold font-['Space_Grotesk']">测速原理</h3>
            </div>
            <div className="text-muted-foreground leading-relaxed space-y-2">
              <p>
                点击"开始测速"后，工具向当前分类下的所有镜像节点发起 HTTP 请求，下载一个测试文件并计时。每个节点依次尝试三种方式：
              </p>
              <ol className="list-decimal list-inside space-y-1 ml-1">
                <li>
                  <span className="text-foreground font-medium">CORS 精确模式</span>——
                  直接读取响应体与文件大小，精确计算延迟与速度
                </li>
                <li>
                  <span className="text-foreground font-medium">No-CORS 估算模式</span>——
                  通过 Performance API 提取网络时间线估算
                </li>
                <li>
                  <span className="text-foreground font-medium">图片加载兜底</span>——
                  利用 Image 对象加载事件完成计时
                </li>
              </ol>
              <p>
                "est."标记的结果来自估算模式，仅供参考。工具分类（Homebrew、pip 等）测的是对应镜像站的静态文件响应速度，
                <span className="text-foreground font-medium">不需要你本地安装这些工具</span>。
              </p>
            </div>
          </section>

          {/* Limitation */}
          <section className="pt-3 border-t border-border/50">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <h3 className="font-semibold font-['Space_Grotesk']">使用限制</h3>
            </div>
            <div className="text-muted-foreground leading-relaxed space-y-2">
              <p>
                浏览器安全沙箱限制了本工具的能力：无法检测你本地是否安装了 pip、Homebrew 等工具，也无法读取它们的配置文件（如 .npmrc、pip.conf）。因此我们无法"自动按你当前使用的源来测速"。
              </p>
              <p>
                测速结果反映的是你当前网络环境到各镜像节点的连接质量，因时因地而异，建议多次测试。各工具的镜像源配置方法，请参考对应官方文档。
              </p>
            </div>
          </section>

          <section className="pt-3 border-t border-border/50">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              <ExternalLink className="h-3 w-3" />
              在 GitHub 上查看源码
            </a>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
