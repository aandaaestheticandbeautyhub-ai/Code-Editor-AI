import React, { createContext, useContext, useEffect, useState } from 'react';
import { STARTER_FILES, getLanguageFromExtension } from '@/lib/constants';

export interface ProjectFile {
  path: string;
  content: string;
  language: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface CodePilotState {
  files: ProjectFile[];
  activeFile: string | null;
  openFiles: string[];
  chatMessages: ChatMessage[];
  beginnerMode: boolean;
  projectName: string;
  setFiles: (files: ProjectFile[] | ((prev: ProjectFile[]) => ProjectFile[])) => void;
  setActiveFile: (path: string | null) => void;
  setOpenFiles: (paths: string[] | ((prev: string[]) => string[])) => void;
  setChatMessages: (msgs: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => void;
  setBeginnerMode: (mode: boolean) => void;
  setProjectName: (name: string) => void;
  updateFileContent: (path: string, content: string) => void;
  createFile: (path: string) => void;
  deleteFile: (path: string) => void;
  renameFile: (oldPath: string, newPath: string) => void;
  closeFile: (path: string) => void;
  openFile: (path: string) => void;
  clearChat: () => void;
}

const CodePilotContext = createContext<CodePilotState | undefined>(undefined);

export const useCodePilot = () => {
  const context = useContext(CodePilotContext);
  if (!context) {
    throw new Error('useCodePilot must be used within a CodePilotProvider');
  }
  return context;
};

export const CodePilotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [files, setFiles] = useState<ProjectFile[]>(() => {
    const saved = localStorage.getItem('codepilot:files');
    return saved ? JSON.parse(saved) : STARTER_FILES;
  });

  const [activeFile, setActiveFile] = useState<string | null>(() => {
    const saved = localStorage.getItem('codepilot:active');
    return saved ? saved : (files.length > 0 ? files[0].path : null);
  });

  const [openFiles, setOpenFiles] = useState<string[]>(() => {
    const saved = localStorage.getItem('codepilot:open');
    if (saved) return JSON.parse(saved);
    return files.length > 0 ? [files[0].path] : [];
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('codepilot:chat');
    return saved ? JSON.parse(saved) : [];
  });

  const [beginnerMode, setBeginnerMode] = useState(() => {
    const saved = localStorage.getItem('codepilot:beginner');
    return saved ? JSON.parse(saved) : false;
  });

  const [projectName, setProjectName] = useState('Pointer.Dev Project');

  useEffect(() => {
    localStorage.setItem('codepilot:files', JSON.stringify(files));
  }, [files]);

  useEffect(() => {
    if (activeFile) {
      localStorage.setItem('codepilot:active', activeFile);
    } else {
      localStorage.removeItem('codepilot:active');
    }
  }, [activeFile]);

  useEffect(() => {
    localStorage.setItem('codepilot:open', JSON.stringify(openFiles));
  }, [openFiles]);

  useEffect(() => {
    localStorage.setItem('codepilot:chat', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem('codepilot:beginner', JSON.stringify(beginnerMode));
  }, [beginnerMode]);

  const updateFileContent = (path: string, content: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.path === path ? { ...f, content } : f))
    );
  };

  const createFile = (path: string) => {
    if (files.some(f => f.path === path)) return;
    const newFile = { path, content: '', language: getLanguageFromExtension(path) };
    setFiles(prev => [...prev, newFile]);
    openFile(path);
  };

  const deleteFile = (path: string) => {
    setFiles(prev => prev.filter(f => f.path !== path));
    setOpenFiles(prev => prev.filter(p => p !== path));
    if (activeFile === path) {
      const remaining = openFiles.filter(p => p !== path);
      setActiveFile(remaining.length > 0 ? remaining[0] : null);
    }
  };

  const renameFile = (oldPath: string, newPath: string) => {
    if (files.some(f => f.path === newPath)) return;
    setFiles(prev => prev.map(f => f.path === oldPath ? { ...f, path: newPath, language: getLanguageFromExtension(newPath) } : f));
    setOpenFiles(prev => prev.map(p => p === oldPath ? newPath : p));
    if (activeFile === oldPath) {
      setActiveFile(newPath);
    }
  };

  const openFile = (path: string) => {
    if (!openFiles.includes(path)) {
      setOpenFiles(prev => [...prev, path]);
    }
    setActiveFile(path);
  };

  const closeFile = (path: string) => {
    const newOpenFiles = openFiles.filter(p => p !== path);
    setOpenFiles(newOpenFiles);
    if (activeFile === path) {
      setActiveFile(newOpenFiles.length > 0 ? newOpenFiles[newOpenFiles.length - 1] : null);
    }
  };

  const clearChat = () => {
    setChatMessages([]);
  };

  return (
    <CodePilotContext.Provider
      value={{
        files,
        activeFile,
        openFiles,
        chatMessages,
        beginnerMode,
        projectName,
        setFiles,
        setActiveFile,
        setOpenFiles,
        setChatMessages,
        setBeginnerMode,
        setProjectName,
        updateFileContent,
        createFile,
        deleteFile,
        renameFile,
        closeFile,
        openFile,
        clearChat
      }}
    >
      {children}
    </CodePilotContext.Provider>
  );
};
