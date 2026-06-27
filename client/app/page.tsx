import Link from "next/link";
import {
  Bot,
  Database,
  Wrench,
  ShieldCheck,
  Headset,
  Layers,
  Brain,
  ArrowRight,
  Sparkles,
  ChevronRight,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  UserCircle,
  Shield,
  Zap,
  Globe,
  Server,
  HardDrive,
  Cpu,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  HERO SECTION                                                       */
/* ------------------------------------------------------------------ */
function HeroSection() {
  const techPills = [
    "LangGraph",
    "Gemini AI",
    "PGVector",
    "BullMQ",
    "Redis",
    "Socket.IO",
    "Next.js",
    "MongoDB",
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0F172A]">
      {/* Animated dot grid background */}
      <div className="absolute inset-0 dot-grid opacity-60" />

      {/* Mesh gradient overlays */}
      <div className="absolute inset-0 mesh-gradient" />

      {/* Floating orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-sm font-medium mb-8">
          <Sparkles className="w-4 h-4" />
          AI-Powered Customer Support
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white leading-tight tracking-tight mb-6">
          Your Business Deserves an{" "}
          <span className="premium-gradient-text-animated">Intelligent</span>
          <br />
          Support Agent
        </h1>

        {/* Subtext */}
        <p className="text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
          I build custom AI support agents that handle customer queries, search
          your knowledge base, manage orders, and seamlessly hand off to human
          agents — all in real-time.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link href="/login" className="btn-primary text-base px-8 py-4">
            See Live Demo
            <ArrowRight className="w-5 h-5" />
          </Link>
          <a
            href="#features"
            className="btn-primary-dark text-base px-8 py-4"
          >
            View Architecture
          </a>
        </div>

        {/* Tech pills */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="text-slate-500 text-sm mr-2">Built with</span>
          {techPills.map((tech, i) => (
            <span
              key={tech}
              className="tech-pill-dark"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-500">
        <span className="text-xs">Scroll to explore</span>
        <div className="w-5 h-8 border-2 border-slate-600 rounded-full flex items-start justify-center p-1">
          <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  FEATURE CARDS                                                      */
/* ------------------------------------------------------------------ */
const features = [
  {
    icon: Database,
    title: "RAG Knowledge Base",
    description:
      "Upload PDFs, CSVs, or text files. The agent chunks, embeds, and stores them in a vector database. It retrieves relevant context before every answer — never hallucinating about your policies.",
    gradient: "from-blue-500/10 to-indigo-500/10",
    iconColor: "text-blue-500 bg-blue-500/10",
  },
  {
    icon: Wrench,
    title: "Smart Tool Calling",
    description:
      "The agent doesn't just chat — it ACTS. It searches your product catalog, looks up orders, checks delivery status, and cancels orders — all autonomously using LangGraph tool nodes.",
    gradient: "from-amber-500/10 to-orange-500/10",
    iconColor: "text-amber-500 bg-amber-500/10",
  },
  {
    icon: ShieldCheck,
    title: "Human-in-the-Loop",
    description:
      "Dangerous actions (cancellations, refunds) trigger an approval popup. The customer must approve before the agent executes. Built with LangGraph's interrupt/resume pattern.",
    gradient: "from-emerald-500/10 to-teal-500/10",
    iconColor: "text-emerald-500 bg-emerald-500/10",
  },
  {
    icon: Headset,
    title: "Live Agent Handoff",
    description:
      "When the AI can't solve it (stolen package, billing disputes), it creates a support ticket and a real human agent enters the SAME chat via WebSockets. Zero page reloads.",
    gradient: "from-violet-500/10 to-purple-500/10",
    iconColor: "text-violet-500 bg-violet-500/10",
  },
  {
    icon: Layers,
    title: "Async Job Processing",
    description:
      "All AI inference runs on BullMQ workers with Redis — never blocking the main server. Document ingestion, embedding, and LLM calls are fully async and scalable.",
    gradient: "from-rose-500/10 to-pink-500/10",
    iconColor: "text-rose-500 bg-rose-500/10",
  },
  {
    icon: Brain,
    title: "Persistent Memory",
    description:
      "Every conversation is checkpointed in MongoDB via LangGraph's MongoDBSaver. Users can close the tab and return — the AI remembers the full context.",
    gradient: "from-cyan-500/10 to-sky-500/10",
    iconColor: "text-cyan-500 bg-cyan-500/10",
  },
];

function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative py-24 sm:py-32 bg-gradient-to-b from-[#0F172A] via-[#0F172A] to-slate-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            What This Agent Can Do
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            A complete AI support system with enterprise-grade features built
            for real business scenarios.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="premium-card-dark p-6 group hover:border-indigo-500/30 transition-all duration-300"
            >
              {/* Icon */}
              <div
                className={`w-12 h-12 rounded-xl ${feature.iconColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <feature.icon className="w-6 h-6" />
              </div>

              <h3 className="text-lg font-semibold text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  CHAT SHOWCASE SECTION                                              */
/* ------------------------------------------------------------------ */
function ChatShowcaseSection() {
  return (
    <section className="relative py-24 sm:py-32 bg-slate-50 overflow-hidden">
      {/* Subtle pattern */}
      <div className="absolute inset-0 dot-grid-dark opacity-30" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-sm font-medium mb-4">
            <MessageSquare className="w-4 h-4" />
            Interactive Demo
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F172A] mb-4">
            See It In Action
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Three real-world scenarios showing how the AI agent handles
            different customer support situations.
          </p>
        </div>

        {/* Chat scenarios */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Scenario A: RAG */}
          <ChatScenario
            title="RAG in Action"
            badge={{ text: "Knowledge Base", color: "badge-info" }}
          >
            <ChatMessage
              role="user"
              content="What's your return policy for electronics?"
            />
            <ChatMessage
              role="bot"
              content="Let me check our policy for you..."
              thinking
            />
            <div className="ml-11 space-y-1">
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <Database className="w-3 h-3" />
                Searching knowledge base...
              </div>
            </div>
            <ChatMessage
              role="bot"
              content="Electronics can be returned within 30 days of purchase with the original receipt. Items must be in original packaging and unused condition. Refunds are processed within 5-7 business days."
            />
          </ChatScenario>

          {/* Scenario B: Human-in-the-Loop */}
          <ChatScenario
            title="Human-in-the-Loop Approval"
            badge={{ text: "Approval Flow", color: "badge-warning" }}
          >
            <ChatMessage
              role="user"
              content="Cancel my recent order please"
            />
            <ChatMessage
              role="bot"
              content="I'll help you cancel your order. Let me look it up..."
              thinking
            />
            <div className="ml-11 space-y-1">
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <Zap className="w-3 h-3" />
                Fetching orders...
              </div>
            </div>
            <ChatMessage
              role="bot"
              content="I found Order #45f8a2b — Wireless Headphones (₹2,499). Status: Processing."
            />
            {/* Approval Card */}
            <div className="ml-11 approval-card">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-900 mb-1">
                    Cancel Order #45f8a2b?
                  </p>
                  <p className="text-xs text-amber-700 mb-3">
                    This action cannot be undone. The refund will be processed
                    in 5-7 days.
                  </p>
                  <div className="flex gap-2">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 text-white text-xs font-semibold rounded-lg hover:bg-amber-700 transition-colors">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-amber-700 border border-amber-300 text-xs font-semibold rounded-lg hover:bg-amber-50 transition-colors">
                      <XCircle className="w-3.5 h-3.5" />
                      Deny
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <ChatMessage
              role="user"
              content="User clicked Approve"
              meta
            />
            <ChatMessage
              role="bot"
              content="✅ Order #45f8a2b has been cancelled successfully. A refund of ₹2,499 will be processed within 5-7 business days."
            />
          </ChatScenario>

          {/* Scenario C: Live Agent Handoff */}
          <ChatScenario
            title="Live Agent Handoff"
            badge={{ text: "Human Escalation", color: "badge-success" }}
          >
            <ChatMessage
              role="user"
              content="My package was stolen from my doorstep. I need a human!"
            />
            <ChatMessage
              role="bot"
              content="I'm sorry to hear that! I'll create a support ticket and get a human agent to help you right away."
              thinking
            />
            {/* System message */}
            <div className="flex justify-center my-2">
              <div className="redirect-card flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-semibold text-emerald-800">
                  Ticket #7829 created — Escalating to human agent
                </span>
              </div>
            </div>
            {/* Human joins */}
            <div className="flex justify-center my-2">
              <div className="human-badge">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                Human agent joined
              </div>
            </div>
            <ChatMessage
              role="human"
              name="Sarah (Support)"
              content="Hi! I'm Sarah from the support team. I'm so sorry about your package. I'm sending a replacement via overnight shipping at no extra charge. You'll receive tracking info within the hour."
            />
          </ChatScenario>
        </div>
      </div>
    </section>
  );
}

/* --- Chat sub-components --- */
function ChatScenario({
  title,
  badge,
  children,
}: {
  title: string;
  badge: { text: string; color: string };
  children: React.ReactNode;
}) {
  return (
    <div className="premium-card overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-[#0F172A] text-sm">{title}</h3>
          <span className={badge.color}>{badge.text}</span>
        </div>
      </div>
      {/* Chat area */}
      <div className="p-4 space-y-3 bg-slate-50/50 min-h-[360px]">
        {children}
      </div>
    </div>
  );
}

function ChatMessage({
  role,
  content,
  thinking,
  meta,
  name,
}: {
  role: "user" | "bot" | "human";
  content: string;
  thinking?: boolean;
  meta?: boolean;
  name?: string;
}) {
  if (meta) {
    return (
      <div className="flex items-center gap-2 ml-11">
        <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
        <span className="text-xs text-slate-400 italic">{content}</span>
      </div>
    );
  }

  const isUser = role === "user";
  const isHuman = role === "human";

  return (
    <div className={`flex gap-2.5 ${isUser ? "flex-row-reverse" : ""}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUser
            ? "bg-indigo-100 text-indigo-600"
            : isHuman
              ? "bg-emerald-100 text-emerald-600"
              : "bg-violet-100 text-violet-600"
        }`}
      >
        {isUser ? (
          <UserCircle className="w-4.5 h-4.5" />
        ) : isHuman ? (
          <Headset className="w-4.5 h-4.5" />
        ) : (
          <Bot className="w-4.5 h-4.5" />
        )}
      </div>

      {/* Bubble */}
      <div className={`max-w-[80%] ${isUser ? "chat-bubble-user" : "chat-bubble-bot"}`}>
        {name && (
          <p className="text-xs font-semibold text-emerald-600 mb-1">{name}</p>
        )}
        <p className={thinking ? "italic opacity-70" : ""}>{content}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  ARCHITECTURE FLOW                                                  */
/* ------------------------------------------------------------------ */
function ArchitectureSection() {
  return (
    <section className="relative py-24 sm:py-32 bg-white overflow-hidden">
      <div className="absolute inset-0 dot-grid-dark opacity-20" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-600 text-sm font-medium mb-4">
            <Server className="w-4 h-4" />
            System Design
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F172A] mb-4">
            Architecture Flow
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            How messages flow through the system — from user to AI and back.
          </p>
        </div>

        {/* Architecture diagram */}
        <div className="bg-slate-50 rounded-2xl p-8 sm:p-12 border border-slate-100">
          {/* Row 1: User to Agent */}
          <div className="flex flex-col lg:flex-row items-center justify-center gap-4 mb-8">
            <FlowBox label="User Message" icon={MessageSquare} />
            <FlowArrow />
            <FlowBox label="Socket.IO Gateway" icon={Globe} highlight="queue" />
            <FlowArrow />
            <FlowBox label="BullMQ Queue" icon={Layers} highlight="queue" />
            <FlowArrow />
            <FlowBox label="LangGraph Agent" icon={Bot} highlight="agent" />
          </div>

          {/* Row 2: Agent to Data sources */}
          <div className="flex items-center justify-center mb-8">
            <div className="h-8 w-px bg-slate-300" />
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-4 mb-8">
            <FlowBox label="PGVector (RAG)" icon={Database} highlight="db" />
            <FlowArrow bidirectional />
            <FlowBox label="PostgreSQL (Orders)" icon={HardDrive} highlight="db" />
            <FlowArrow bidirectional />
            <FlowBox label="MongoDB (Memory)" icon={Cpu} highlight="db" />
          </div>

          {/* Bidirectional arrow up */}
          <div className="flex items-center justify-center mb-8">
            <div className="h-8 w-px bg-slate-300" />
          </div>

          {/* Row 3: Response back */}
          <div className="flex flex-col lg:flex-row items-center justify-center gap-4">
            <FlowBox label="AI Response" icon={Sparkles} highlight="agent" />
            <FlowArrow />
            <FlowBox label="Socket.IO Emit" icon={Globe} highlight="queue" />
            <FlowArrow />
            <FlowBox label="User Receives" icon={CheckCircle2} />
          </div>
        </div>
      </div>
    </section>
  );
}

function FlowBox({
  label,
  icon: Icon,
  highlight,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  highlight?: "db" | "queue" | "agent";
}) {
  const highlightClass =
    highlight === "db"
      ? "flow-box-db"
      : highlight === "queue"
        ? "flow-box-queue"
        : highlight === "agent"
          ? "flow-box-agent"
          : "flow-box";

  return (
    <div className={`${highlightClass} flex items-center gap-2.5 whitespace-nowrap`}>
      <Icon className="w-4 h-4 flex-shrink-0" />
      {label}
    </div>
  );
}

function FlowArrow({ bidirectional }: { bidirectional?: boolean }) {
  if (bidirectional) {
    return (
      <div className="flow-arrow flex-col gap-0.5 hidden lg:flex">
        <ChevronRight className="w-4 h-4 rotate-[-90deg]" />
        <ChevronRight className="w-4 h-4 rotate-90" />
      </div>
    );
  }
  return (
    <div className="flow-arrow hidden lg:flex">
      <ChevronRight className="w-5 h-5" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  CTA FOOTER                                                         */
/* ------------------------------------------------------------------ */
function CTASection() {
  return (
    <section className="relative py-24 sm:py-32 bg-[#0F172A] overflow-hidden">
      <div className="absolute inset-0 dot-grid opacity-40" />
      <div className="absolute inset-0 mesh-gradient" />

      {/* Glowing orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/8 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
          Ready to add AI to your business?
        </h2>
        <p className="text-slate-400 text-lg sm:text-xl mb-10 max-w-2xl mx-auto">
          Let&apos;s build something incredible together. I can customize this
          agent for your specific use case — e-commerce, SaaS, healthcare, or
          any industry.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-base px-8 py-4"
          >
            Get in Touch
            <ArrowRight className="w-5 h-5" />
          </a>
          <Link
            href="/login"
            className="btn-primary-dark text-base px-8 py-4"
          >
            Try the Demo
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  FOOTER                                                             */
/* ------------------------------------------------------------------ */
function Footer() {
  return (
    <footer className="bg-[#0F172A] border-t border-white/5 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white text-sm">Nexora</span>
        </div>
        <p className="text-slate-500 text-sm">
          Built as a portfolio project. AI-powered customer support agent
          system.
        </p>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN PAGE                                                          */
/* ------------------------------------------------------------------ */
export default function LandingPage() {
  return (
    <main className="flex-1">
      <HeroSection />
      <FeaturesSection />
      <ChatShowcaseSection />
      <ArchitectureSection />
      <CTASection />
      <Footer />
    </main>
  );
}
