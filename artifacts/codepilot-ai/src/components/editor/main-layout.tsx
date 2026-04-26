import React from 'react';
import { useClerk, useUser } from '@clerk/react';
import { useLocation } from 'wouter';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import { LogOut } from 'lucide-react';
import { FileExplorer } from './file-explorer';
import { CodeEditor } from './code-editor';
import { ChatPanel } from './chat-panel';
import { CodePilotProvider } from './codepilot-context';

export function MainLayout() {
  const { signOut } = useClerk();
  const { user } = useUser();
  const [, setLocation] = useLocation();

  return (
    <CodePilotProvider>
      <div className="h-screen w-full bg-background flex flex-col overflow-hidden text-foreground selection:bg-primary/30">
        {/* App Header */}
        <header className="h-12 border-b border-border/50 bg-card/50 flex items-center px-4 shrink-0 shadow-sm z-10 backdrop-blur-sm justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-white">
                <path d="m18 16 4-4-4-4" />
                <path d="m6 8-4 4 4 4" />
                <path d="m14.5 4-5 16" />
              </svg>
            </div>
            <h1 className="font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">
              Pointer.Dev
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground hidden sm:block">
              {user?.primaryEmailAddress?.emailAddress ?? user?.fullName ?? "Signed in"}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-xs"
              onClick={() => signOut(() => setLocation("/"))}
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </Button>
          </div>
        </header>

        {/* Main Workspace */}
        <div className="flex-1 min-h-0">
          <ResizablePanelGroup
            direction="horizontal"
            className="h-full w-full rounded-none"
          >
            {/* Left Sidebar */}
            <ResizablePanel defaultSize={18} minSize={12} maxSize={30} className="bg-sidebar">
              <FileExplorer />
            </ResizablePanel>
            
            <ResizableHandle className="w-1 bg-border/40 hover:bg-primary/50 transition-colors data-[resize-handle-state=drag]:bg-primary" />
            
            {/* Center Editor */}
            <ResizablePanel defaultSize={55} minSize={30}>
              <CodeEditor />
            </ResizablePanel>
            
            <ResizableHandle className="w-1 bg-border/40 hover:bg-primary/50 transition-colors data-[resize-handle-state=drag]:bg-primary" />
            
            {/* Right Chat Panel */}
            <ResizablePanel defaultSize={27} minSize={20} maxSize={40} className="bg-sidebar">
              <ChatPanel />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>
    </CodePilotProvider>
  );
}
