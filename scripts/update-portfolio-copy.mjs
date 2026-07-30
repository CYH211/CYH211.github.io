import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bundlePath = path.join(root, "assets", "index-dbcb68f6.js");
let source = await readFile(bundlePath, "utf8");

const replacements = [
  [
    "children:`用实验与叙事，观察 AI 如何选择`",
    "children:`用 AI 创作有传播力的短视频`",
  ],
  [
    "children:`AI Experiments`",
    "children:`Featured Works`",
  ],
  [
    "id:`projects`,label:`实验作品`,href:`#projects`",
    "id:`projects`,label:`主要作品`,href:`#projects`",
  ],
  [
    [
      "children:`实验作品`",
      "children:`主要作品`",
      "children:`以下作品是部分作品`",
    ],
    "children:`以下是部分作品`",
  ],
  [
    "value:`10`,label:`完整视频项目`",
    "value:`11`,label:`完整视频项目`",
  ],
  [
    "value:`Visual / AI Designer`",
    "value:`AI Content Creator / AIGC`",
  ],
  [
    [
      "value:`Brand / KV / AIGC`",
      "value:`AI 实验内容 / 内容运营 / 自动化工作流`",
    ],
    "value:`内容创作 / 内容运营 / 自动化工作流`",
  ],
  [
    [
      "value:`江南大学 视觉传达设计`",
      "value:`烟台南山学院 · 人工智能本科`",
    ],
    "value:`人工智能本科`",
  ],
  [
    "value:`杭州 / Remote`",
    "value:`成都 / Remote`",
  ],
  [
    [
      "Yr=[`品牌视觉系统`,`营销主视觉`,`AI 创意提案`,`活动物料设计`,`落地输出`]",
      "Yr=[`AI 实验内容`,`选题与行业研究`,`脚本与视频生产`,`AI Agent / 自动化工作流`,`账号增长与数据复盘`]",
    ],
    "Yr=[`内容创作`,`选题与行业研究`,`脚本与视频生产`,`AI Agent / 自动化工作流`,`账号增长与数据复盘`]",
  ],
  [
    [
      "Xr=[{time:`2023.4`,text:`蓝桥杯嵌入式大赛 · 省三`},{time:`2023.8`,text:`全国智能车竞赛 · 省三`},{time:`2023.11`,text:`山东省智能技术应用设计大赛 · 省一`},{time:`2024.6`,text:`山东潍坊自行车挑战赛 · 第33名`},{time:`2024.8`,text:`全国智能车竞赛 · 国二兼省一`},{time:`2024.11`,text:`山东省智能技术应用设计大赛 · 省一`},{time:`2025.7`,text:`健身顾问`},{time:`2026.1`,text:`互联网实习`}]",
      "Xr=[{time:`2022.09–2026.07`,text:`烟台南山学院 · 人工智能本科`},{time:`2023.01–2023.06`,text:`蓝桥杯嵌入式赛题 · 软件编程 · 省三`},{time:`2023.05–2024.08`,text:`全国大学生智能车竞赛 · 核心算法开发 · 国二`},{time:`2023–2024`,text:`山东省智能技术应用设计大赛 · 两次省一`},{time:`2025.12–2026.07`,text:`AI 精品内容账号 · 选题、文案、运营与画面制作 · 单作最高 2000 万+播放`}]",
    ],
    "Xr=[{time:`2022.09–2026.07`,text:`人工智能本科`},{time:`2023.01–2023.06`,text:`蓝桥杯嵌入式赛题 · 软件编程 · 省三`},{time:`2023.05–2024.08`,text:`全国大学生智能车竞赛 · 核心算法开发 · 国二`},{time:`2023–2024`,text:`山东省智能技术应用设计大赛 · 两次省一`},{time:`2025.12–2026.07`,text:`AI 精品内容账号 · 选题、文案、运营与画面制作 · 单作最高 2000 万+播放`}]",
  ],
  [
    "$r=[{link:`#strengths`,text:`Visual System`,description:`熟悉品牌视觉、版式、色彩与营销场景落地。`},{link:`#strengths`,text:`AI Exploration`,description:`结合趋势参考与 AI 工具，快速形成创意方向。`},{link:`#strengths`,text:`Project Delivery`,description:`具备需求拆解、沟通协作和快速迭代能力。`},{link:`#strengths`,text:`Detail Control`,description:`注重画面质感、素材规范与最终输出一致性。`}]",
    "$r=[{link:`#strengths`,text:`AI Content Strategy`,description:`覆盖选题研究、脚本策划、账号定位与数据复盘。`},{link:`#strengths`,text:`AIGC Production`,description:`使用 Midjourney、即梦、可灵等工具完成视觉与视频内容生产。`},{link:`#strengths`,text:`AI Workflow`,description:`使用 Claude、Codex、Gemini、Agent、RAG 与 n8n 搭建提效工作流。`},{link:`#strengths`,text:`Technical Foundation`,description:`具备 C/C++、Python、OpenCV、PyTorch 与嵌入式开发基础。`}]",
  ],
  [
    "将品牌调性、用户视角与业务目标转化为清晰可执行的视觉方案。",
    "把人工智能技术、内容策划与实验叙事，转化为可传播、可验证的 AI 内容。",
  ],
  [
    [
      "本科毕业于江南大学设计学院视觉传达设计专业，曾在杭州橙光文化传媒有限公司担任视觉设计实习生。熟悉品牌物料、活动宣传图、产品主视觉、线下展架与宣传单页等全品类设计流程，能够独立完成视觉创意、优化迭代与落地输出。",
      "烟台南山学院人工智能专业本科，具备智能车算法、计算机视觉与嵌入式开发经历。专注 AI 内容创作与账号运营，能够独立完成选题研究、脚本策划、视觉生成、视频制作与数据复盘。曾从 0 到 1 搭建 AI 垂类内容账号，单个作品最高播放量超过 2000 万。",
    ],
    "人工智能专业本科，具备智能车算法、计算机视觉与嵌入式开发经历。专注 AI 内容创作与账号运营，能够独立完成选题研究、脚本策划、视觉生成、视频制作与数据复盘。曾从 0 到 1 搭建 AI 垂类内容账号，单个作品最高播放量超过 2000 万。",
  ],
  [
    "从设计基础、趋势判断、沟通协作到落地输出，形成稳定的项目交付闭环。",
    "将人工智能技术基础、内容策划、AIGC 生产与数据复盘串联成完整的内容工作流。",
  ],
  [
    "Available for visual / brand / AI design projects",
    "Available for AI content / AIGC / content operations opportunities",
  ],
  [
    "linzhixia_design@163.com",
    "chen2014612054@126.com",
  ],
];

let changed = 0;

for (const [before, after] of replacements) {
  const candidates = Array.isArray(before) ? before : [before];
  const matched = candidates.find((candidate) => source.includes(candidate));

  if (matched) {
    source = source.replace(matched, after);
    changed += 1;
    continue;
  }

  if (!source.includes(after)) {
    throw new Error(
      `Portfolio copy target not found: ${candidates[0].slice(0, 80)}`
    );
  }
}

await writeFile(bundlePath, source, "utf8");
console.log(`Portfolio copy aligned (${changed} replacement groups updated).`);
