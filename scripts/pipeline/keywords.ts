/**
 * CS 키워드 사전 + 논문 제목에서 키워드 추출
 *
 * 사전 항목은 `"Label"` 또는 `["Label", ...별칭]` 형식이다. 별칭은 모두 Label 하나로 집계된다.
 *
 * 매칭 규칙:
 * - 복수형 허용: "LLM" → "LLMs", "Diffusion Model" → "Diffusion Models"
 * - 하이픈·공백 변형 허용: "Pre-Training" → "Pretraining", "Pre-training", "Pre Training"
 * - 대소문자: 일반 단어는 무시, 약어(대문자가 2개 이상인 한 단어, 예: AR, SAT, LoRA, IoT)는 그대로 일치해야 함
 * - 긴 별칭이 먼저 매칭되고 그 구간은 지워진다. "Graph Neural Networks"는 GNN으로만 세고 Graph로는 안 센다.
 * - 한 제목에서 같은 Label은 한 번만 센다.
 *
 * 너무 일반적인 단어(Efficient, 3D, Graph, Complexity, Latency 등)는 일부러 넣지 않았다.
 */

type Entry = string | [label: string, ...aliases: string[]];

export const KEYWORD_CATEGORIES: Record<string, Entry[]> = {
  "LLM & Language Models": [
    ["LLM", "Large Language Model", "ChatGPT", "GPT"],
    "Language Model",
    "Instruction Tuning",
    "RLHF",
    "In-Context Learning",
    "Chain-of-Thought",
    "Prompt",
    ["Fine-Tuning", "Fine-Tuned"],
    ["Pretraining", "Pre-Trained"],
    "Reasoning",
    "Hallucination",
    ["KV Cache", "Key-Value Cache"],
    "Test-Time",
  ],
  "Generative Models": [
    ["Diffusion", "Diffusion Model"],
    "Text-to-Image",
    "Image Generation",
    "Video Generation",
    "Flow Matching",
    "Score Matching",
    "Generative",
    "GAN",
    "VAE",
    "Autoregressive",
  ],
  "Transformer & Attention": [
    ["Vision Transformer", "ViT"],
    "Transformer",
    "Self-Attention",
    "Attention",
    "BERT",
    ["State Space Model", "Mamba"],
  ],
  "Graph Neural Networks": [
    ["GNN", "Graph Neural Network", "GCN", "Graph Convolutional Network"],
    "Knowledge Graph",
    "Graph Transformer",
    "Message Passing",
  ],
  "Reinforcement Learning": [
    ["Reinforcement Learning", "RL"],
    "Reward Model",
    "Multi-Agent",
    "Policy Optimization",
  ],
  "Computer Vision": [
    "Object Detection",
    "Semantic Segmentation",
    "Instance Segmentation",
    "Segmentation",
    "Point Cloud",
    "Depth Estimation",
    "Image Restoration",
    "Super-Resolution",
    ["3D Gaussian Splatting", "3D Gaussian", "Gaussian Splatting"],
    ["NeRF", "Neural Radiance Field", "Radiance Field"],
    ["Vision-Language", "Vision-Language Model", "VLM"],
  ],
  NLP: [
    "Machine Translation",
    "Summarization",
    "Question Answering",
    "Sentiment Analysis",
    "Named Entity Recognition",
    "Relation Extraction",
    "Text Classification",
    "Information Extraction",
  ],
  "Robustness & Safety": [
    "Adversarial",
    "Robustness",
    "Fairness",
    "Bias",
    "Safety",
    "Alignment",
    "Backdoor",
    "Watermark",
    "Jailbreak",
    "Unlearning",
  ],
  Efficiency: [
    ["MoE", "Mixture of Experts"],
    "Knowledge Distillation",
    "Quantization",
    "Pruning",
    "Compression",
    "Low-Rank",
    "LoRA",
    "Sparse",
  ],
  "Representation Learning": [
    "Contrastive Learning",
    "Self-Supervised",
    "Representation Learning",
    "Foundation Model",
    "Multimodal",
    "Embedding",
    "CLIP",
  ],
  "Federated & Privacy": [
    "Federated Learning",
    "Differential Privacy",
    "Privacy",
  ],
  Optimization: [
    "Optimization",
    "Convergence",
    "Gradient Descent",
  ],
  "Retrieval & Agents": [
    ["RAG", "Retrieval-Augmented"],
    ["Agent", "Agentic"],
    "Autonomous",
  ],
  "Data & Benchmarks": [
    "Benchmark",
    "Dataset",
    "Data Augmentation",
  ],
  "Transfer & Adaptation": [
    "Zero-Shot",
    "Few-Shot",
    "Transfer Learning",
    "Domain Adaptation",
    "Continual Learning",
    "Meta-Learning",
  ],
  // === Systems ===
  "Operating Systems": [
    "Operating System",
    "Kernel",
    "Microkernel",
    "Container",
    "Serverless",
    "Virtualization",
    "Disaggregation",
    "Memory Management",
    "Storage",
    "File System",
    ["Scheduling", "Scheduler"],
    "RDMA",
    "SmartNIC",
    "FPGA",
    "CXL",
  ],
  "Cloud & Distributed": [
    "Cloud",
    "Microservice",
    "Distributed",
    "Consensus",
    "Replication",
    "Load Balancing",
    "Fault Tolerance",
    "Consistency",
    "Key-Value Store",
    "MapReduce",
    "Dataflow",
    "Stream Processing",
  ],
  // === Architecture ===
  "Computer Architecture": [
    "Accelerator",
    "GPU",
    "TPU",
    "NPU",
    "RISC-V",
    "Cache",
    "Prefetch",
    "Memory Hierarchy",
    "Out-of-Order",
    "Pipeline",
    "Speculative",
    "Branch Prediction",
    "DRAM",
    ["Processing-in-Memory", "PIM"],
    "Chiplet",
    "NoC",
    "Interconnect",
    "ASIC",
    "Reconfigurable",
    "Near-Data Processing",
    "DNN Accelerator",
  ],
  // === Security ===
  "Cryptography & Security": [
    "Encryption",
    "Homomorphic",
    "Zero-Knowledge",
    ["Multi-Party Computation", "Secure Multi-Party Computation"],
    "Lattice",
    "Post-Quantum",
    "Signature",
    "Hash",
    "Blockchain",
    "Smart Contract",
    "Vulnerability",
    "Fuzzing",
    "Malware",
    "Intrusion Detection",
    "Access Control",
    "Authentication",
    "Side-Channel",
    ["Trusted Execution", "TEE"],
    "SGX",
    "Secure Computation",
    "TLS",
    "PKI",
  ],
  // === Networks ===
  Networking: [
    "Congestion Control",
    "TCP",
    "Routing",
    ["SDN", "Software-Defined Networking", "Software-Defined Network"],
    "NFV",
    "5G",
    "6G",
    "IoT",
    "Edge Computing",
    "CDN",
    "Data Center",
    "Network Function",
    "Programmable Switch",
    "P4",
    "Wireless",
    "Cellular",
    "Spectrum",
    "QoS",
  ],
  // === Database ===
  "Database Systems": [
    "Query Optimization",
    "Query Processing",
    "Transaction",
    "ACID",
    "B-Tree",
    "LSM",
    "OLAP",
    "OLTP",
    "Data Warehouse",
    "Data Lake",
    "ETL",
    "SQL",
    "NoSQL",
    "NewSQL",
    "Column Store",
    "Vector Database",
    "Embedding Index",
    "Approximate Query",
    "Cardinality Estimation",
    "Learned Index",
  ],
  // === Software Engineering ===
  "Software Engineering": [
    "Code Generation",
    "Code Review",
    "Bug Detection",
    "Debugging",
    "Testing",
    "Test Generation",
    "Static Analysis",
    "Program Analysis",
    "Formal Verification",
    "Model Checking",
    "Software Maintenance",
    "Refactoring",
    "Code Clone",
    "Technical Debt",
    "CI/CD",
    "DevOps",
    "Code Completion",
    "Copilot",
    "LLM for Code",
    ["Program Repair", "Automated Program Repair", "APR"],
  ],
  // === HCI ===
  "HCI & Interaction": [
    "User Study",
    "Usability",
    "Accessibility",
    "Haptic",
    "Gesture",
    "Eye Tracking",
    "Mixed Reality",
    ["AR", "Augmented Reality"],
    ["VR", "Virtual Reality"],
    ["XR", "Extended Reality"],
    "Wearable",
    "Conversational",
    "Chatbot",
    "Crowdsourcing",
    "Visualization",
    "Visual Analytics",
  ],
  // === Graphics ===
  "Computer Graphics": [
    "Rendering",
    "Ray Tracing",
    "Global Illumination",
    "Mesh",
    "Texture",
    "Physics-Based",
    "Fluid",
    "Deformable",
    "Animation",
    "Motion Capture",
    "Neural Rendering",
    "Reconstruction",
  ],
  // === PL ===
  "Programming Languages": [
    "Type System",
    "Type Theory",
    "Compiler",
    "JIT",
    "Garbage Collection",
    "Memory Safety",
    "Concurrency",
    "Parallelism",
    "Functional Programming",
    "Dependent Type",
    "Proof Assistant",
    "SMT",
    "SAT",
    "Abstract Interpretation",
    "Program Synthesis",
    "DSL",
  ],
  // === Robotics ===
  "Robotics & Control": [
    "Robot",
    "Manipulation",
    "Grasping",
    "Navigation",
    "SLAM",
    "Localization",
    "Motion Planning",
    "Path Planning",
    "Sim-to-Real",
    "Imitation Learning",
    ["Autonomous Driving", "Self-Driving"],
    ["UAV", "Drone"],
    "Humanoid",
    "Legged Robot",
  ],
  // === Theory ===
  "Algorithms & Theory": [
    "Approximation Algorithm",
    "Randomized Algorithm",
    "Online Algorithm",
    "Streaming Algorithm",
    "Sublinear",
    "NP-Hard",
    "Lower Bound",
    "Upper Bound",
    "Combinatorial",
    "Linear Programming",
    "Convex",
    "Matroid",
    "Submodular",
    ["Parameterized", "Fixed-Parameter"],
  ],
  // === Real-Time & Embedded ===
  "Real-Time & Embedded": [
    "Real-Time",
    "Embedded",
    "Worst-Case",
    "WCET",
    "Schedulability",
    "Mixed-Criticality",
    ["Cyber-Physical", "CPS"],
    "Automotive",
  ],
};

/** 별칭 → 대표 Label. */
const ALIASES: { alias: string; label: string }[] = [];
for (const entries of Object.values(KEYWORD_CATEGORIES)) {
  for (const e of entries) {
    const [label, ...rest] = typeof e === "string" ? [e] : e;
    for (const alias of [label, ...rest]) {
      if (!ALIASES.some((a) => a.alias === alias)) ALIASES.push({ alias, label });
    }
  }
}

/** 대표 Label 목록 (중복 없음). */
export const KEYWORDS: string[] = [...new Set(ALIASES.map((a) => a.label))];

/**
 * 약어면 대소문자를 구분한다. 공백이 없고, 하이픈·슬래시로 나눈 조각 중 하나라도
 * 첫 글자 뒤에 대문자가 있으면 약어로 본다 (AR, SAT, LoRA, IoT, 5G, RISC-V, CI/CD).
 * "Fine-Tuning", "B-Tree"처럼 조각마다 첫 글자만 대문자인 단어는 대소문자를 무시한다.
 */
function isAcronym(alias: string): boolean {
  return !/\s/.test(alias) && alias.split(/[-/]/).some((part) => /[A-Z]/.test(part.slice(1)));
}

function buildPattern(alias: string): RegExp {
  const body = alias
    .split(/[-\s]+/)
    .map((part) => part.replace(/[/\\^$*+?.()|[\]{}]/g, "\\$&"))
    .join("[-\\s]?");
  // Letter-final aliases may take a plural suffix; "B-Tree" → "B-Trees", "LLM" → "LLMs".
  const plural = /[A-Za-z]$/.test(alias) ? "(?:e?s)?" : "";
  return new RegExp(`(?<![A-Za-z0-9])${body}${plural}(?![A-Za-z0-9])`, isAcronym(alias) ? "g" : "gi");
}

// Longest alias first so that longer phrases claim their span before shorter ones.
const PATTERNS = ALIASES.map((a) => ({ ...a, regex: buildPattern(a.alias) })).sort(
  (a, b) => b.alias.length - a.alias.length,
);

/**
 * 논문 제목에서 대표 Label 목록을 추출한다. 같은 Label은 한 번만 들어간다.
 */
export function extractKeywords(title: string): string[] {
  let text = title;
  const found = new Set<string>();
  for (const { label, regex } of PATTERNS) {
    regex.lastIndex = 0;
    if (!regex.test(text)) continue;
    found.add(label);
    regex.lastIndex = 0;
    // Blank out the matched span so shorter aliases inside it cannot match again.
    text = text.replace(regex, (m) => " ".repeat(m.length));
  }
  return [...found];
}
