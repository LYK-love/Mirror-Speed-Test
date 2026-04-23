export type MirrorCategory =
  | "general"
  | "brew"
  | "pip"
  | "rustup"
  | "npm"
  | "docker"
  | "ubuntu"
  | "conda";

export interface Mirror {
  id: string;
  name: string;
  region: string;
  category: MirrorCategory;
  testUrl: string;
  sizeHint: number; // bytes, for estimating speed
  description?: string;
}

export const CATEGORY_LABELS: Record<MirrorCategory, string> = {
  general: "通用",
  brew: "Homebrew",
  pip: "PyPI",
  rustup: "Rustup",
  npm: "npm",
  docker: "Docker",
  ubuntu: "Ubuntu",
  conda: "Conda",
};

export const MIRRORS: Mirror[] = [
  // General / Multi-purpose
  {
    id: "tsinghua",
    name: "清华大学",
    region: "北京",
    category: "general",
    testUrl: "https://mirrors.tuna.tsinghua.edu.cn/static/js/common.js",
    sizeHint: 2048,
    description: "TUNA 开源软件镜像站",
  },
  {
    id: "ustc",
    name: "中国科学技术大学",
    region: "合肥",
    category: "general",
    testUrl: "https://mirrors.ustc.edu.cn/static/js/common.js",
    sizeHint: 2048,
    description: "USTC LUG 镜像站",
  },
  {
    id: "aliyun",
    name: "阿里云",
    region: "杭州",
    category: "general",
    testUrl: "https://mirrors.aliyun.com/assets/images/favicon.png",
    sizeHint: 1024,
    description: "阿里云开源镜像",
  },
  {
    id: "tencent",
    name: "腾讯云",
    region: "广州",
    category: "general",
    testUrl: "https://mirrors.cloud.tencent.com/favicon.ico",
    sizeHint: 1024,
    description: "腾讯云软件源",
  },
  {
    id: "huawei",
    name: "华为云",
    region: "贵阳",
    category: "general",
    testUrl: "https://repo.huaweicloud.com/repository/maven/org/junit/junit/4.12/junit-4.12.pom",
    sizeHint: 10240,
    description: "华为云 Maven 仓库",
  },
  {
    id: "sjtu",
    name: "上海交通大学",
    region: "上海",
    category: "general",
    testUrl: "https://mirrors.sjtug.sjtu.edu.cn/static/common.js",
    sizeHint: 2048,
    description: "SJTUG 镜像站",
  },
  {
    id: "zju",
    name: "浙江大学",
    region: "杭州",
    category: "general",
    testUrl: "https://mirrors.zju.edu.cn/assets/favicon.ico",
    sizeHint: 1024,
    description: "ZJU 开源镜像",
  },
  {
    id: "163",
    name: "网易",
    region: "杭州",
    category: "general",
    testUrl: "https://mirrors.163.com/favicon.ico",
    sizeHint: 1024,
    description: "网易开源镜像",
  },

  // Homebrew
  {
    id: "tsinghua-brew",
    name: "清华大学 (Homebrew)",
    region: "北京",
    category: "brew",
    testUrl: "https://mirrors.tuna.tsinghua.edu.cn/homebrew-bottles/api/formula.json",
    sizeHint: 51200,
    description: "清华 Homebrew bottles",
  },
  {
    id: "aliyun-brew",
    name: "阿里云 (Homebrew)",
    region: "杭州",
    category: "brew",
    testUrl: "https://mirrors.aliyun.com/homebrew/homebrew-bottles/api/formula.json",
    sizeHint: 51200,
    description: "阿里 Homebrew bottles",
  },
  {
    id: "ustc-brew",
    name: "中科大 (Homebrew)",
    region: "合肥",
    category: "brew",
    testUrl: "https://mirrors.ustc.edu.cn/homebrew-bottles/api/formula.json",
    sizeHint: 51200,
    description: "USTC Homebrew bottles",
  },

  // pip / PyPI
  {
    id: "tsinghua-pip",
    name: "清华大学 (PyPI)",
    region: "北京",
    category: "pip",
    testUrl: "https://pypi.tuna.tsinghua.edu.cn/simple/pip/",
    sizeHint: 8192,
    description: "清华 PyPI 镜像",
  },
  {
    id: "aliyun-pip",
    name: "阿里云 (PyPI)",
    region: "杭州",
    category: "pip",
    testUrl: "https://mirrors.aliyun.com/pypi/simple/pip/",
    sizeHint: 8192,
    description: "阿里 PyPI 镜像",
  },
  {
    id: "douban-pip",
    name: "豆瓣 (PyPI)",
    region: "北京",
    category: "pip",
    testUrl: "https://pypi.doubanio.com/simple/pip/",
    sizeHint: 8192,
    description: "豆瓣 PyPI 镜像",
  },
  {
    id: "tencent-pip",
    name: "腾讯云 (PyPI)",
    region: "广州",
    category: "pip",
    testUrl: "https://mirrors.cloud.tencent.com/pypi/simple/pip/",
    sizeHint: 8192,
    description: "腾讯 PyPI 镜像",
  },

  // Rustup
  {
    id: "tsinghua-rust",
    name: "清华大学 (Rust)",
    region: "北京",
    category: "rustup",
    testUrl: "https://mirrors.tuna.tsinghua.edu.cn/rustup/rustup/release-stable.toml",
    sizeHint: 1024,
    description: "清华 Rustup 镜像",
  },
  {
    id: "ustc-rust",
    name: "中科大 (Rust)",
    region: "合肥",
    category: "rustup",
    testUrl: "https://mirrors.ustc.edu.cn/rust-static/rustup/release-stable.toml",
    sizeHint: 1024,
    description: "USTC Rustup 镜像",
  },

  // npm
  {
    id: "taobao-npm",
    name: "淘宝 (npm)",
    region: "杭州",
    category: "npm",
    testUrl: "https://registry.npmmirror.com/npm/latest",
    sizeHint: 10240,
    description: "淘宝 npm 镜像 (npmmirror)",
  },
  {
    id: "tencent-npm",
    name: "腾讯云 (npm)",
    region: "广州",
    category: "npm",
    testUrl: "https://mirrors.cloud.tencent.com/npm/npm/latest",
    sizeHint: 10240,
    description: "腾讯 npm 镜像",
  },
  {
    id: "huawei-npm",
    name: "华为云 (npm)",
    region: "贵阳",
    category: "npm",
    testUrl: "https://repo.huaweicloud.com/repository/npm/npm/latest",
    sizeHint: 10240,
    description: "华为 npm 镜像",
  },

  // Docker Hub
  {
    id: "aliyun-docker",
    name: "阿里云 (Docker)",
    region: "杭州",
    category: "docker",
    testUrl: "https://mirrors.aliyun.com/docker-ce/linux/ubuntu/dists/stable/Release",
    sizeHint: 2048,
    description: "阿里 Docker CE 镜像",
  },
  {
    id: "ustc-docker",
    name: "中科大 (Docker)",
    region: "合肥",
    category: "docker",
    testUrl: "https://mirrors.ustc.edu.cn/docker-ce/linux/ubuntu/dists/stable/Release",
    sizeHint: 2048,
    description: "USTC Docker CE 镜像",
  },
  {
    id: "tsinghua-docker",
    name: "清华大学 (Docker)",
    region: "北京",
    category: "docker",
    testUrl: "https://mirrors.tuna.tsinghua.edu.cn/docker-ce/linux/ubuntu/dists/stable/Release",
    sizeHint: 2048,
    description: "清华 Docker CE 镜像",
  },

  // Ubuntu
  {
    id: "tsinghua-ubuntu",
    name: "清华大学 (Ubuntu)",
    region: "北京",
    category: "ubuntu",
    testUrl: "https://mirrors.tuna.tsinghua.edu.cn/ubuntu/dists/stable/Release",
    sizeHint: 2048,
    description: "清华 Ubuntu 镜像",
  },
  {
    id: "ustc-ubuntu",
    name: "中科大 (Ubuntu)",
    region: "合肥",
    category: "ubuntu",
    testUrl: "https://mirrors.ustc.edu.cn/ubuntu/dists/stable/Release",
    sizeHint: 2048,
    description: "USTC Ubuntu 镜像",
  },
  {
    id: "aliyun-ubuntu",
    name: "阿里云 (Ubuntu)",
    region: "杭州",
    category: "ubuntu",
    testUrl: "https://mirrors.aliyun.com/ubuntu/dists/stable/Release",
    sizeHint: 2048,
    description: "阿里 Ubuntu 镜像",
  },

  // Conda
  {
    id: "tsinghua-conda",
    name: "清华大学 (Conda)",
    region: "北京",
    category: "conda",
    testUrl: "https://mirrors.tuna.tsinghua.edu.cn/anaconda/pkgs/main/linux-64/current_repodata.json",
    sizeHint: 51200,
    description: "清华 Anaconda 镜像",
  },
  {
    id: "aliyun-conda",
    name: "阿里云 (Conda)",
    region: "杭州",
    category: "conda",
    testUrl: "https://mirrors.aliyun.com/anaconda/pkgs/main/linux-64/current_repodata.json",
    sizeHint: 51200,
    description: "阿里 Anaconda 镜像",
  },
];

export const TOOL_COMMANDS: Record<MirrorCategory, { detect: string; config: string }> = {
  general: { detect: "", config: "" },
  brew: {
    detect: "which brew || echo 'Homebrew not installed'",
    config:
      'export HOMEBREW_BOTTLE_DOMAIN="https://mirrors.tuna.tsinghua.edu.cn/homebrew-bottles"',
  },
  pip: {
    detect: "which pip3 || which pip || echo 'pip not installed'",
    config:
      "pip config set global.index-url https://pypi.tuna.tsinghua.edu.cn/simple",
  },
  rustup: {
    detect: "which rustup || echo 'rustup not installed'",
    config:
      'export RUSTUP_DIST_SERVER="https://mirrors.tuna.tsinghua.edu.cn/rustup"',
  },
  npm: {
    detect: "which npm || echo 'npm not installed'",
    config: "npm config set registry https://registry.npmmirror.com",
  },
  docker: {
    detect: "which docker || echo 'Docker not installed'",
    config:
      '# Add to /etc/docker/daemon.json:\n{"registry-mirrors": ["https://mirrors.aliyun.com"]}',
  },
  ubuntu: {
    detect: "lsb_release -a 2>/dev/null || echo 'Not an Ubuntu system'",
    config:
      'sudo sed -i "s|archive.ubuntu.com|mirrors.tuna.tsinghua.edu.cn|g" /etc/apt/sources.list',
  },
  conda: {
    detect: "which conda || echo 'conda not installed'",
    config:
      "conda config --add channels https://mirrors.tuna.tsinghua.edu.cn/anaconda/pkgs/main/",
  },
};

export function getMirrorsByCategory(category: MirrorCategory): Mirror[] {
  return MIRRORS.filter((m) => m.category === category);
}

export function getAllCategories(): MirrorCategory[] {
  const cats = new Set(MIRRORS.map((m) => m.category));
  return Array.from(cats);
}
