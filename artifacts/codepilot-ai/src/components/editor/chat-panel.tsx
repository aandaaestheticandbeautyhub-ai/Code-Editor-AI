import React, { useRef, useState, useEffect } from 'react';
import { useCodePilot } from './codepilot-context';
import { Send, Bot, User, Sparkles, MessageSquare, Loader2, RefreshCw } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatWithAi, useGenerateProject } from '@workspace/api-client-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

export function ChatPanel() {
  const { 
    chatMessages, 
    setChatMessages, 
    activeFile, 
    files, 
    beginnerMode, 
    setBeginnerMode,
    setFiles,
    setActiveFile,
    setProjectName
  } = useCodePilot();
  
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatePrompt, setGeneratePrompt] = useState('');

  const chatWithAi = useChatWithAi();
  const generateProject = useGenerateProject();

  const currentFile = files.find(f => f.path === activeFile);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, chatWithAi.isPending]);

  const handleSend = () => {
    if (!input.trim()) return;

    const newMessages = [...chatMessages, { role: 'user' as const, content: input.trim() }];
    setChatMessages(newMessages);
    setInput('');

    chatWithAi.mutate({
      data: {
        messages: newMessages,
        code: currentFile?.content,
        language: currentFile?.language
      }
    }, {
      onSuccess: (data) => {
        setChatMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      },
      onError: (err) => {
        toast.error(err.message || 'Failed to send message');
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleGenerateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!generatePrompt.trim()) return;

    generateProject.mutate({
      data: { prompt: generatePrompt }
    }, {
      onSuccess: (data) => {
        setFiles(data.files);
        setProjectName(data.name);
        if (data.files.length > 0) {
          setActiveFile(data.files[0].path);
        }
        setChatMessages(prev => [
          ...prev,
          { role: 'assistant', content: `I've generated the project "${data.name}": ${data.description}` }
        ]);
        setIsGenerating(false);
        setGeneratePrompt('');
        toast.success("Project generated successfully!");
      },
      onError: (err) => {
        toast.error(err.message || "Failed to generate project");
      }
    });
  };

  return (
    <div className="flex flex-col h-full bg-sidebar border-l border-border/50">
      <div className="h-12 flex items-center justify-between px-4 border-b border-border/50 shrink-0">
        <div className="flex items-center gap-2 font-semibold text-sm text-sidebar-foreground">
          <Bot className="h-4 w-4 text-primary" />
          AI Assistant
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Switch 
              id="beginner-mode" 
              checked={beginnerMode}
              onCheckedChange={setBeginnerMode}
              className="data-[state=checked]:bg-primary"
            />
            <Label htmlFor="beginner-mode" className="text-xs text-sidebar-foreground cursor-pointer">Beginner Mode</Label>
          </div>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar"
      >
        {chatMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6 max-w-[280px] mx-auto">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
              <Bot className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-sidebar-foreground mb-2">How can I help?</h3>
              <p className="text-sm text-muted-foreground">I can explain code, fix bugs, or help you build something new from scratch.</p>
            </div>
            <div className="w-full space-y-2">
              <Button variant="outline" className="w-full justify-start text-left h-auto py-2.5 bg-card/50 border-border/50 hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all" onClick={() => setInput("Explain the current file to me")}>
                Explain the current file
              </Button>
              <Button variant="outline" className="w-full justify-start text-left h-auto py-2.5 bg-card/50 border-border/50 hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all" onClick={() => setInput("How do I center a div?")}>
                How do I center a div?
              </Button>
              <Button variant="outline" className="w-full justify-start text-left h-auto py-2.5 bg-card/50 border-border/50 hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all" onClick={() => setIsGenerating(true)}>
                <Sparkles className="h-4 w-4 mr-2 text-primary" /> Generate new project
              </Button>
            </div>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {chatMessages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-secondary text-secondary-foreground' : 'bg-primary/20 text-primary'
                }`}>
                  {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div className={`flex-1 px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                    : 'bg-card text-card-foreground border border-border/50 rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
            {chatWithAi.isPending && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="flex-1 px-4 py-3 rounded-2xl rounded-tl-sm bg-card text-card-foreground border border-border/50 text-sm">
                  <div className="flex space-x-1.5 items-center h-5">
                    <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      <div className="p-4 bg-sidebar border-t border-border/50 shrink-0">
        <div className="flex justify-between items-center mb-2 px-1">
          <Button variant="ghost" size="sm" className="h-6 text-xs px-2 text-muted-foreground hover:text-primary hover:bg-primary/10" onClick={() => setIsGenerating(true)}>
            <Sparkles className="h-3 w-3 mr-1" />
            Generate Project
          </Button>
        </div>
        <div className="relative">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI anything..."
            className="pr-12 min-h-[80px] max-h-[200px] bg-card/50 border-border/50 focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary resize-none transition-all"
            disabled={chatWithAi.isPending}
          />
          <Button 
            size="icon" 
            className="absolute bottom-2 right-2 h-8 w-8 rounded-full shadow-md"
            onClick={handleSend}
            disabled={!input.trim() || chatWithAi.isPending}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Dialog open={isGenerating} onOpenChange={setIsGenerating}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" /> Generate Project
            </DialogTitle>
            <DialogDescription>
              Describe the project you want to build. This will replace your current files.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleGenerateProject} className="space-y-4 mt-4">
            <Textarea 
              autoFocus
              placeholder="e.g., Build a modern portfolio website with a dark theme, a hero section, and a contact form." 
              value={generatePrompt} 
              onChange={(e) => setGeneratePrompt(e.target.value)}
              className="min-h-[100px]"
              disabled={generateProject.isPending}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsGenerating(false)} disabled={generateProject.isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={!generatePrompt.trim() || generateProject.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90">
                {generateProject.isPending ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
