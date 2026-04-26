import React, { useState } from 'react';
import { useCodePilot } from './codepilot-context';
import { FileCode2, FileJson, FileText, FolderOpen, MoreVertical, Plus, Trash2, Edit2, File as FileIcon } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

const getFileIcon = (filename: string) => {
  if (filename.endsWith('.html') || filename.endsWith('.css')) return <FileCode2 className="h-4 w-4 text-blue-400" />;
  if (filename.endsWith('.js') || filename.endsWith('.ts')) return <FileCode2 className="h-4 w-4 text-yellow-400" />;
  if (filename.endsWith('.json')) return <FileJson className="h-4 w-4 text-green-400" />;
  if (filename.endsWith('.md')) return <FileText className="h-4 w-4 text-purple-400" />;
  return <FileIcon className="h-4 w-4 text-gray-400" />;
};

export function FileExplorer() {
  const { files, activeFile, openFile, createFile, deleteFile, renameFile, projectName } = useCodePilot();
  
  const [isCreating, setIsCreating] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  
  const [renamingFile, setRenamingFile] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFileName.trim()) {
      createFile(newFileName.trim());
      setIsCreating(false);
      setNewFileName('');
    }
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (renamingFile && renameValue.trim()) {
      renameFile(renamingFile, renameValue.trim());
      setRenamingFile(null);
      setRenameValue('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-border/50 text-sidebar-foreground">
      <div className="h-12 flex items-center px-4 border-b border-border/50 justify-between shrink-0">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <FolderOpen className="h-4 w-4 text-primary" />
          {projectName}
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsCreating(true)}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {files.map((file) => (
            <div
              key={file.path}
              className={`group flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer text-sm transition-colors ${
                activeFile === file.path 
                  ? 'bg-primary/20 text-primary-foreground font-medium' 
                  : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              }`}
              onClick={() => openFile(file.path)}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                {getFileIcon(file.path)}
                <span className="truncate">{file.path}</span>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100">
                    <MoreVertical className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32">
                  <DropdownMenuItem onClick={(e) => {
                    e.stopPropagation();
                    setRenamingFile(file.path);
                    setRenameValue(file.path);
                  }}>
                    <Edit2 className="h-4 w-4 mr-2" /> Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteFile(file.path);
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
      </ScrollArea>

      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-[320px]">
          <DialogHeader>
            <DialogTitle>New File</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit}>
            <Input 
              autoFocus
              placeholder="index.js" 
              value={newFileName} 
              onChange={(e) => setNewFileName(e.target.value)} 
            />
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button type="submit">Create</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!renamingFile} onOpenChange={(open) => !open && setRenamingFile(null)}>
        <DialogContent className="sm:max-w-[320px]">
          <DialogHeader>
            <DialogTitle>Rename File</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRenameSubmit}>
            <Input 
              autoFocus
              value={renameValue} 
              onChange={(e) => setRenameValue(e.target.value)} 
            />
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setRenamingFile(null)}>Cancel</Button>
              <Button type="submit">Rename</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
