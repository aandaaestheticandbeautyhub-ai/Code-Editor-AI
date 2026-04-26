import React, { useState } from 'react';
import { useCodePilot } from './codepilot-context';
import Editor from '@monaco-editor/react';
import { Play, Download, Copy, Wand2, HelpCircle, X, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFixCode, useExplainCode } from '@workspace/api-client-react';
import { toast } from 'sonner';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

export function CodeEditor() {
  const { files, activeFile, openFiles, closeFile, openFile, updateFileContent, beginnerMode, setChatMessages } = useCodePilot();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const fixCode = useFixCode();
  const explainCode = useExplainCode();

  const currentFile = files.find(f => f.path === activeFile);

  const handleFixCode = () => {
    if (!currentFile) return;
    fixCode.mutate({
      data: {
        code: currentFile.content,
        language: currentFile.language
      }
    }, {
      onSuccess: (data) => {
        updateFileContent(currentFile.path, data.fixedCode);
        setChatMessages(prev => [
          ...prev,
          { role: 'assistant', content: data.explanation }
        ]);
        toast.success("Code fixed successfully!");
      },
      onError: (err) => {
        toast.error(err.message || "Failed to fix code");
      }
    });
  };

  const handleExplainCode = () => {
    if (!currentFile) return;
    explainCode.mutate({
      data: {
        code: currentFile.content,
        language: currentFile.language,
        beginnerMode
      }
    }, {
      onSuccess: (data) => {
        setChatMessages(prev => [
          ...prev,
          { role: 'assistant', content: data.explanation }
        ]);
      },
      onError: (err) => {
        toast.error(err.message || "Failed to explain code");
      }
    });
  };

  const handleCopy = async () => {
    if (!currentFile) return;
    try {
      await navigator.clipboard.writeText(currentFile.content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      toast.success("Copied to clipboard");
    } catch (err) {
      toast.error("Failed to copy");
    }
  };

  const handleDownload = async () => {
    try {
      const zip = new JSZip();
      files.forEach(file => {
        zip.file(file.path, file.content);
      });
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, 'codepilot-project.zip');
      toast.success("Project downloaded successfully!");
    } catch (err) {
      toast.error("Failed to download project");
    }
  };

  if (!currentFile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background text-muted-foreground">
        <div className="text-center p-8 rounded-xl border border-border/50 bg-card/30 backdrop-blur-sm max-w-sm">
          <Wand2 className="h-12 w-12 mx-auto mb-4 text-primary/50" />
          <h2 className="text-xl font-semibold text-foreground mb-2">No file open</h2>
          <p className="text-sm">Select a file from the explorer or create a new one to start coding.</p>
        </div>
      </div>
    );
  }

  const isHtml = currentFile.language === 'html';

  return (
    <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] overflow-hidden">
      {/* Tabs */}
      <div className="flex bg-[#252526] border-b border-[#3c3c3c] overflow-x-auto custom-scrollbar shrink-0">
        {openFiles.map(path => (
          <div
            key={path}
            onClick={() => openFile(path)}
            className={`group flex items-center gap-2 px-4 py-2 border-r border-[#3c3c3c] cursor-pointer min-w-fit max-w-[200px] text-sm transition-colors
              ${activeFile === path 
                ? 'bg-[#1e1e1e] text-[#cccccc] border-t-2 border-t-primary border-b border-b-transparent' 
                : 'bg-[#2d2d2d] text-[#969696] hover:bg-[#2d2d2d] border-t-2 border-t-transparent border-b border-b-transparent'
              }`}
          >
            <span className="truncate">{path}</span>
            <Button
              variant="ghost"
              size="icon"
              className={`h-5 w-5 rounded-sm opacity-0 group-hover:opacity-100 hover:bg-[#3c3c3c] ${activeFile === path ? 'opacity-100' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                closeFile(path);
              }}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#1e1e1e] border-b border-[#3c3c3c] shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-1 rounded bg-[#2d2d2d] text-[#969696] uppercase tracking-wider font-mono">
            {currentFile.language}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isHtml && (
            <Button size="sm" variant="secondary" className="h-8 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 hover:text-blue-300" onClick={() => setIsPreviewOpen(true)}>
              <Play className="h-4 w-4 mr-1.5" /> Preview
            </Button>
          )}
          <Button size="sm" variant="outline" className="h-8 bg-[#2d2d2d] border-[#3c3c3c] text-[#cccccc] hover:bg-[#3c3c3c]" onClick={handleFixCode} disabled={fixCode.isPending}>
            {fixCode.isPending ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Wand2 className="h-4 w-4 mr-1.5" />}
            Fix Code
          </Button>
          <Button size="sm" variant="outline" className="h-8 bg-[#2d2d2d] border-[#3c3c3c] text-[#cccccc] hover:bg-[#3c3c3c]" onClick={handleExplainCode} disabled={explainCode.isPending}>
            {explainCode.isPending ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <HelpCircle className="h-4 w-4 mr-1.5" />}
            Explain
          </Button>
          <div className="w-px h-4 bg-[#3c3c3c] mx-1" />
          <Button size="icon" variant="ghost" className="h-8 w-8 text-[#969696] hover:text-[#cccccc] hover:bg-[#3c3c3c]" onClick={handleCopy} title="Copy Code">
            {isCopied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
          </Button>
          <Button size="icon" variant="ghost" className="h-8 w-8 text-[#969696] hover:text-[#cccccc] hover:bg-[#3c3c3c]" onClick={handleDownload} title="Download Project">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-0 relative">
        <Editor
          height="100%"
          language={currentFile.language}
          theme="vs-dark"
          value={currentFile.content}
          onChange={(val) => {
            if (val !== undefined) {
              updateFileContent(currentFile.path, val);
            }
          }}
          options={{
            minimap: { enabled: true },
            wordWrap: 'on',
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: "smooth",
            fontFamily: "var(--font-mono)",
            fontSize: 14,
            padding: { top: 16 }
          }}
        />
      </div>

      {/* Preview Modal */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-zinc-950 border-border/50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
            <DialogTitle className="text-sm font-medium flex items-center gap-2">
              <Play className="h-4 w-4 text-blue-500" /> Live Preview
            </DialogTitle>
            <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full" onClick={() => setIsPreviewOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 bg-white">
            <iframe
              title="preview"
              className="w-full h-full border-0"
              sandbox="allow-scripts allow-modals allow-forms allow-popups"
              srcDoc={
                files.find(f => f.path === 'index.html')?.content.replace(
                  '</head>',
                  `<style>${files.find(f => f.path === 'style.css')?.content || ''}</style></head>`
                ).replace(
                  '</body>',
                  `<script>${files.find(f => f.path === 'script.js')?.content || ''}</script></body>`
                ) || currentFile.content
              }
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
