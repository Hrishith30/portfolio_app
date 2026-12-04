export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  domain: string;
  impactHeadline: string;
  narrative: string;
  outcomes: string[];
  stack: string[];
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  discipline: string;
  year: string;
  accentHex: string;
  surfaceHex: string;
  artVariant: "rag" | "sgchain" | "attendance";
  lead: string;
  story: string;
  outcomes: string[];
  stack: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  period: string;
  note?: string;
}

export interface DisciplineGroup {
  name: string;
  items: string[];
}

export const PROFILE = {
  name: "Hrishith Raj Reddy Malgireddy",
  shortName: "Hrishith Malgireddy",
  role: "Forward Deployed AI Engineer",
  studioLine: "AI Systems, Cloud Architecture & Full-Stack Product Engineering",
  location: "Columbia, Missouri",
  email: "hrishithrajreddy22@gmail.com",
  phone: "+1-573-639-3854",
  github: "https://github.com/Hrishith30",
  linkedin: "https://www.linkedin.com/in/hrishith-raj-reddy-malgireddy-919750262/",
  siteUrl: "https://hrishith30.github.io/portfolio",
  manifestoLead:
    "I work directly beside founders, researchers, and product teams to turn ambiguous AI ideas into dependable production software.",
  manifestoBody:
    "Currently Founding Software Developer at Cure Culture building privacy-aware GenAI systems for mental health and wellness. Previously a Computer Science graduate researcher and teaching assistant at the University of Missouri, grounded in PyTorch modeling, cloud infrastructure, and OWASP application security.",
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: "rag-assistant",
    index: "01",
    title: "AI Knowledge Assistant (RAG)",
    discipline: "GenAI Orchestration & Evaluation",
    year: "2025",
    accentHex: "#3C54D4",
    surfaceHex: "#D9DFF2",
    artVariant: "rag",
    lead: "Retrieval-augmented reasoning backed by PostgreSQL vector search and automated faithfulness checks.",
    story:
      "Built an end-to-end knowledge assistant engineered for reliable technical question answering. Rather than relying on raw prompt wrappers, the system couples deterministic document ingestion with PostgreSQL vector retrieval, LangChain agent orchestration, and evaluation workflows that score answer quality and grounding before responses ship.",
    outcomes: [
      "Modular document chunking and vector indexing pipelines built as reusable backend APIs.",
      "Structured LLM outputs orchestrated via LangChain and agentic tool workflows.",
      "Automated evaluation harness measuring response faithfulness, consistency, and system latency.",
    ],
    stack: ["Python", "LLM APIs", "RAG", "Vector Search", "LangChain", "PostgreSQL", "AI Agents"],
  },
  {
    id: "sgchain-sdn",
    index: "02",
    title: "SGChain & SDN Power-Grid Defense",
    discipline: "Machine Learning & Graph Security",
    year: "2024",
    accentHex: "#D44C27",
    surfaceHex: "#EFE0DA",
    artVariant: "sgchain",
    lead: "Neural networks fused with Knowledge Graphs to detect DDoS attacks on smart-grid PMU telemetry at 92% accuracy.",
    story:
      "Designed a security detection engine for software-defined smart power grids where distributed denial-of-service traffic threatens real-time Phasor Measurement Unit telemetry. Combining relational Knowledge Graphs with neural classifiers inside containerized AWS SageMaker services achieved 92% detection accuracy with live Prometheus and Grafana visibility.",
    outcomes: [
      "92% DDoS detection accuracy validated on power-grid PMU telemetry datasets.",
      "Dockerized training and inference pipelines automated through Jenkins CI on AWS SageMaker.",
      "Real-time Prometheus and Grafana observability tracking model health and grid anomalies.",
    ],
    stack: ["Python", "AWS", "SageMaker", "Docker", "Jenkins", "Prometheus", "Grafana"],
  },
  {
    id: "smart-attendance",
    index: "03",
    title: "Smart Attendance Recognition",
    discipline: "Computer Vision & Automation",
    year: "2023",
    accentHex: "#2F6B55",
    surfaceHex: "#DCE7E2",
    artVariant: "attendance",
    lead: "Automated OpenCV facial recognition workflow eliminating manual roll calls and saving 5+ admin hours weekly.",
    story:
      "Replaced repetitive manual attendance tracking with an automated computer-vision pipeline built on Python and OpenCV. Video capture feeds synchronize recognized student profiles straight into a MySQL database and compile cohort attendance reports automatically every week.",
    outcomes: [
      "Automated face detection and enrollment matching in Python and OpenCV.",
      "Saved 5+ administrative hours every week via automated report generation.",
      "Full MySQL, PHP, and JavaScript record administration interface.",
    ],
    stack: ["Python", "OpenCV", "MySQL", "PHP", "JavaScript", "Bootstrap"],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "cure-culture",
    role: "Founding Software Developer",
    company: "Cure Culture",
    location: "Columbia, MO",
    period: "Nov 2025 – Present",
    domain: "Health & Wellness AI",
    impactHeadline: "Leading GenAI product engineering, cloud infrastructure, and full-stack delivery.",
    narrative:
      "Partnering directly with startup leadership to design and deploy GenAI capabilities for an AI-enabled mental health and wellness platform in a privacy-sensitive healthcare domain. Built agentic workflows with Claude Code and Cursor alongside Python, Django, PostgreSQL, GCP, Terraform, Astro, React, and TypeScript.",
    outcomes: [
      "Translated stakeholder product goals directly into shipped AI features and privacy-conscious backend architecture.",
      "Engineered REST APIs and data pipelines in Python, Django, and PostgreSQL backed by GCP, Terraform, Docker, and CI/CD.",
      "Built fast frontend interfaces across TypeScript, Astro, React, Vite, and Tailwind CSS.",
    ],
    stack: ["Python", "Django", "PostgreSQL", "GCP", "Terraform", "Docker", "TypeScript", "Astro", "React"],
  },
  {
    id: "mizzou",
    role: "Research Assistant & Teaching Assistant",
    company: "University of Missouri – Columbia",
    location: "Columbia, MO",
    period: "Aug 2023 – Jul 2025",
    domain: "PyTorch ML & Cybersecurity",
    impactHeadline: "+15% PyTorch prediction accuracy, 20% faster model training, and 60+ students mentored per term.",
    narrative:
      "Built PyTorch deep-learning pipelines for ferrite core power loss prediction while automating research data workflows and mentoring 60+ students each semester across cybersecurity and software engineering labs.",
    outcomes: [
      "Improved ferrite core power loss prediction accuracy by 15% over baseline approaches in PyTorch.",
      "Cut training duration by 20% through system-level workflow optimization and hyperparameter tuning.",
      "Built Python REST automation scripts and mentored 60+ students per semester in cybersecurity labs.",
    ],
    stack: ["PyTorch", "Python", "REST APIs", "Machine Learning", "Cybersecurity"],
  },
  {
    id: "remote-raise",
    role: "Software Developer Intern",
    company: "Remote Raise Digital",
    location: "Remote",
    period: "Nov 2022 – Mar 2023",
    domain: "Production MERN Systems",
    impactHeadline: "1,500+ monthly users, 25% faster API responses, and automated <30 minute Docker/Jenkins releases.",
    narrative:
      "Built and scaled customer-facing MERN stack web applications while re-architecting Node.js/MongoDB endpoints, observability, and containerized delivery pipelines.",
    outcomes: [
      "Delivered responsive React applications serving 1,500+ monthly users.",
      "Reduced average Node.js/Express/MongoDB API latency by 25%.",
      "Compressed deployment cycles from hours to under 30 minutes with Docker, Jenkins, Prometheus, Grafana, and Jest.",
    ],
    stack: ["React", "Node.js", "Express.js", "MongoDB", "Docker", "Jenkins", "Prometheus", "Grafana", "Jest"],
  },
  {
    id: "supraja",
    role: "Cybersecurity Analyst & Ethical Hacking Intern",
    company: "Supraja Technologies",
    location: "India",
    period: "Jan 2022 – Nov 2022",
    domain: "Application Security",
    impactHeadline: "50% faster vulnerability assessments and 10+ OWASP Top 10 backend vulnerabilities remediated.",
    narrative:
      "Executed OWASP penetration testing across web applications and built Python automation scripts to eliminate repetitive security assessment work.",
    outcomes: [
      "Cut manual vulnerability assessment time by 50% with custom Python security scripts.",
      "Identified and helped engineering teams remediate 10+ backend vulnerabilities using OWASP Top 10 standards.",
    ],
    stack: ["Python", "OWASP Top 10", "Burp Suite", "OWASP ZAP", "Nmap", "Kali Linux", "Wireshark"],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: "M.S. in Computer Science",
    institution: "University of Missouri – Columbia",
    location: "Columbia, MO",
    period: "2023 – 2025",
    note: "Artificial Intelligence, Machine Learning, Cloud Computing, Database Systems, Cybersecurity",
  },
  {
    degree: "B.Tech. in Computer Science & Engineering",
    institution: "Sreyas Institute of Engineering & Technology",
    location: "Hyderabad, India",
    period: "2019 – 2023",
  },
];

export const DISCIPLINES: DisciplineGroup[] = [
  {
    name: "GenAI & Machine Learning",
    items: ["Prompt Engineering", "RAG Systems", "AI Agents", "Claude Code & Cursor", "LangChain", "MCP Servers", "PyTorch", "OpenCV"],
  },
  {
    name: "Cloud & Infrastructure",
    items: ["Google Cloud Platform", "AWS & SageMaker", "Azure", "Terraform", "Docker", "Kubernetes", "GitHub Actions", "Jenkins", "Prometheus & Grafana"],
  },
  {
    name: "Languages, Backend & Data",
    items: ["Python", "TypeScript", "JavaScript", "Java", "C++", "C#", "Django", "Flask", "Node.js & Express", "PostgreSQL", "MongoDB", "MySQL", "Vector Databases"],
  },
  {
    name: "Frontend & Security",
    items: ["Next.js", "React", "Astro", "Vite", "Tailwind CSS", "Jest & API Testing", "OWASP Top 10", "Burp Suite & ZAP", "Wireshark & Nmap"],
  },
];
