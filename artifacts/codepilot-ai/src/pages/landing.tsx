import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sparkles, Code2, MessageSquare, Wand2 } from "lucide-react";

export function LandingPage() {
  const [, setLocation] = useLocation();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <header className="border-b border-border/50 bg-card/30 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={`${basePath}/logo.svg`} alt="Pointer.Dev" className="w-8 h-8" />
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-purple-300 to-blue-300 bg-clip-text text-transparent">
              Pointer.Dev
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setLocation("/sign-in")}>
              Sign in
            </Button>
            <Button
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500"
              onClick={() => setLocation("/sign-up")}
            >
              Sign up
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-24 pb-16">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            AI-powered code editor for everyone
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-br from-white via-purple-200 to-blue-300 bg-clip-text text-transparent">
            Write code with an AI partner that actually helps
          </h1>
          <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
            Pointer.Dev is a beginner-friendly code editor with a built-in AI assistant
            that fixes bugs, explains code, and generates entire projects from a prompt.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-base px-8"
              onClick={() => setLocation("/sign-up")}
            >
              Get started free
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-purple-500/30 hover:bg-purple-500/10 text-base px-8"
              onClick={() => setLocation("/sign-in")}
            >
              Sign in
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Sign up with Google or email — start coding in seconds.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-24">
          {[
            {
              icon: Code2,
              title: "Smart code editor",
              body: "Monaco-powered editor with syntax highlighting for HTML, CSS, JS, TS, Python, JSON, and more.",
            },
            {
              icon: MessageSquare,
              title: "AI chat assistant",
              body: "Ask questions, get bug fixes, and learn what your code does in plain English.",
            },
            {
              icon: Wand2,
              title: "Project generator",
              body: "Describe what you want to build — Pointer.Dev creates a full multi-file project for you.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl p-6 bg-card/50 border border-border/50 backdrop-blur-sm"
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/20 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-purple-300" />
              </div>
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-border/50 mt-16">
        <div className="max-w-6xl mx-auto px-6 py-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Pointer.Dev — built with care.
        </div>
      </footer>
    </div>
  );
}
