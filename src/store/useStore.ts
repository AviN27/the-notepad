import { create } from 'zustand';

interface File {
    id: string;
    name: string;
    content: string;
    path?: string;
    isUnsaved?: boolean;
    language?: string;
    sortMode?: 'asc' | 'desc' | null;
    originalContent?: string | null;
}

interface AppState {
    files: File[];
    activeFileId: string | null;
    addFile: (file: File) => void;
    closeFile: (id: string) => void;
    setActiveFile: (id: string) => void;
    updateFileContent: (id: string, content: string) => void;
    updateFilePath: (id: string, path: string, isUnsaved?: boolean) => void;
    setFileLanguage: (id: string, language: string) => void;
    projectFolder: { path: string; name: string } | null;
    setProjectFolder: (folder: { path: string; name: string } | null) => void;

    // Search State
    isSearchVisible: boolean; // Sidebar Search (Global / Find All)
    toggleSearch: (visible?: boolean) => void;

    // Search Functionality
    searchMode: 'find' | 'replace';
    setSearchMode: (mode: 'find' | 'replace') => void;

    searchQuery: string;
    setSearchQuery: (query: string) => void;

    replaceQuery: string;
    setReplaceQuery: (query: string) => void;

    searchOptions: { caseSensitive: boolean; exactMatch: boolean };
    setSearchOptions: (options: { caseSensitive: boolean; exactMatch: boolean }) => void;
    searchResults: { line: number; ch: number; content: string }[];
    setSearchResults: (results: { line: number; ch: number; content: string }[]) => void;
    scrollToLine: number | null;
    setScrollToLine: (line: number | null) => void;

    // Editor Options
    wordWrap: boolean;
    toggleWordWrap: () => void;

    isZenMode: boolean;
    toggleZenMode: () => void;

    showPreview: boolean;
    togglePreview: () => void;

    // Settings
    isSettingsVisible: boolean;
    toggleSettings: (visible?: boolean) => void;
    fontSize: number;
    setFontSize: (size: number) => void;
    theme: 'light' | 'dark' | 'system';
    setTheme: (theme: 'light' | 'dark' | 'system') => void;
    tabSize: number;
    setTabSize: (size: number) => void;



    toggleSort: (direction: 'asc' | 'desc') => void;

    // Status Bar State
    cursorPosition: { line: number; col: number };
    setCursorPosition: (pos: { line: number; col: number }) => void;

    // Tab Operations
    duplicateFile: (id: string) => void;
    closeOtherFiles: (id: string) => void;
    closeAllFiles: () => void;
    closeFilesLeft: (id: string) => void;
    closeFilesRight: (id: string) => void;

    hydrate: () => void;
}

export const useStore = create<AppState>((set) => ({
    files: [{ id: '1', name: 'Untitled 1', content: '', isUnsaved: false }],
    activeFileId: '1',
    projectFolder: null,

    isSearchVisible: false,
    toggleSearch: (visible) => set((state) => ({ isSearchVisible: visible !== undefined ? visible : !state.isSearchVisible })),

    searchMode: 'find',
    setSearchMode: (mode) => set({ searchMode: mode }),

    searchQuery: '',
    setSearchQuery: (query) => set({ searchQuery: query }),

    replaceQuery: '',
    setReplaceQuery: (query) => set({ replaceQuery: query }),

    searchOptions: { caseSensitive: false, exactMatch: false },
    setSearchOptions: (options) => set({ searchOptions: options }),
    searchResults: [],
    setSearchResults: (results) => set({ searchResults: results }),
    scrollToLine: null,
    setScrollToLine: (line) => set({ scrollToLine: line }),

    wordWrap: false,
    toggleWordWrap: () => set((state) => ({ wordWrap: !state.wordWrap })),

    isZenMode: false,
    toggleZenMode: () => set((state) => ({ isZenMode: !state.isZenMode })),

    showPreview: false,
    togglePreview: () => set((state) => ({ showPreview: !state.showPreview })),

    // Settings
    isSettingsVisible: false,
    toggleSettings: (visible) => set((state) => ({ isSettingsVisible: visible !== undefined ? visible : !state.isSettingsVisible })),

    fontSize: 14,
    setFontSize: (size) => set({ fontSize: size }),

    theme: 'system',
    setTheme: (theme) => set({ theme }),

    tabSize: 4,
    setTabSize: (size) => set({ tabSize: size }),

    toggleSort: (direction) => set((state) => {
        const activeFile = state.files.find(f => f.id === state.activeFileId);
        if (!activeFile) return state;

        // Untoggle (Revert)
        if (activeFile.sortMode === direction) {
            return {
                files: state.files.map(f => f.id === state.activeFileId ? {
                    ...f,
                    content: f.originalContent || f.content, // Restore original
                    sortMode: null,
                    originalContent: null
                } : f)
            };
        }

        // Toggle On (or Switch Direction)
        const originalContent = activeFile.originalContent || activeFile.content;

        const sourceLines = originalContent.split('\n');
        sourceLines.sort((a, b) => direction === 'asc' ? a.localeCompare(b) : b.localeCompare(a));
        const sortedContent = sourceLines.join('\n');

        return {
            files: state.files.map(f => f.id === state.activeFileId ? {
                ...f,
                content: sortedContent,
                sortMode: direction,
                originalContent: originalContent
            } : f)
        };
    }),


    cursorPosition: { line: 1, col: 1 },
    setCursorPosition: (pos) => set({ cursorPosition: pos }),

    addFile: (file) => set((state) => ({ files: [...state.files, file], activeFileId: file.id })),
    closeFile: (id) => set((state) => {
        const newFiles = state.files.filter((f) => f.id !== id);

        if (newFiles.length === 0) {
            const newFile = { id: Date.now().toString(), name: 'Untitled 1', content: '', isUnsaved: false };
            return {
                files: [newFile],
                activeFileId: newFile.id
            };
        }

        return {
            files: newFiles,
            activeFileId: state.activeFileId === id ? newFiles[newFiles.length - 1].id : state.activeFileId
        };
    }),
    setActiveFile: (id) => set({ activeFileId: id }),

    duplicateFile: (id) => set((state) => {
        const fileToDup = state.files.find(f => f.id === id);
        if (!fileToDup) return state;

        const newFile: File = {
            ...fileToDup,
            id: crypto.randomUUID(),
            name: `${fileToDup.name} copy`, // Simple renaming strategy
            path: undefined, // New file is unsaved
            isUnsaved: true
        };

        const activeIndex = state.files.findIndex(f => f.id === id);
        const newFiles = [...state.files];
        newFiles.splice(activeIndex + 1, 0, newFile); // Insert after current

        return {
            files: newFiles,
            activeFileId: newFile.id
        };
    }),

    closeOtherFiles: (id) => set((state) => ({
        files: state.files.filter(f => f.id === id),
        activeFileId: id
    })),

    closeAllFiles: () => set(() => {
        const newFile = { id: Date.now().toString(), name: 'Untitled 1', content: '', isUnsaved: false };
        return {
            files: [newFile],
            activeFileId: newFile.id
        };
    }),

    closeFilesLeft: (id) => set((state) => {
        const index = state.files.findIndex(f => f.id === id);
        if (index === -1) return state;
        return {
            files: state.files.slice(index), // Keep from index to end
            activeFileId: id // Ensure active file is the one we clicked (safe assumption)
        };
    }),

    closeFilesRight: (id) => set((state) => {
        const index = state.files.findIndex(f => f.id === id);
        if (index === -1) return state;
        return {
            files: state.files.slice(0, index + 1), // Keep from start to index
            activeFileId: id
        };
    }),

    updateFileContent: (id, content) => set((state) => ({
        files: state.files.map((f) => f.id === id
            ? {
                ...f,
                content,
                isUnsaved: true,
                sortMode: null, // Reset sort on edit
                originalContent: null
            }
            : f)
    })),
    setFileLanguage: (id, language) => set((state) => ({
        files: state.files.map((f) => f.id === id ? { ...f, language } : f)
    })),
    updateFilePath: (id, path, isUnsaved) => set((state) => ({
        files: state.files.map((f) => {
            if (f.id === id) {
                const name = path.split(/[\/\\]/).pop() || path;
                return { ...f, path, name, isUnsaved: isUnsaved ?? f.isUnsaved };
            }
            return f;
        })
    })),
    setProjectFolder: (folder) => {
        set({ projectFolder: folder });
        localStorage.setItem('projectFolder', JSON.stringify(folder));
    },

    // Actions to hydrate state
    hydrate: () => {
        try {
            const savedFiles = localStorage.getItem('openFiles');
            const savedActiveId = localStorage.getItem('activeFileId');
            const savedProject = localStorage.getItem('projectFolder');

            if (savedFiles) {
                const parsedFiles = JSON.parse(savedFiles);
                if (Array.isArray(parsedFiles) && parsedFiles.length > 0) {
                    set({ files: parsedFiles });

                    // Restore active ID or default to first
                    if (savedActiveId && parsedFiles.some((f: File) => f.id === savedActiveId)) {
                        set({ activeFileId: savedActiveId });
                    } else {
                        set({ activeFileId: parsedFiles[0].id });
                    }
                } else {
                    // Fallback if saved list is empty
                    const newFile = { id: Date.now().toString(), name: 'Untitled 1', content: '', isUnsaved: false };
                    set({ files: [newFile], activeFileId: newFile.id });
                }
            } else {
                // No saved session? Make sure we have the default one (already in initial state, but good to be explicit for re-hydration)
                // Actually default state handles this, but let's be safe if hydrate is called manually.
            }

            if (savedProject) {
                set({ projectFolder: JSON.parse(savedProject) });
            }
        } catch (e) {
            console.error('Failed to hydrate store:', e);
        }
    }
}));

// Subscribe to store changes to persist state
useStore.subscribe((state) => {
    const filesToSave = state.files.map(f => {
        // If file is saved to disk (has path), don't duplicate content in localStorage
        // Unless it's unsaved, but even then, we might want to be careful. 
        // For now: if path exists, save empty content. We'll rely on reloading from disk.
        // If it's unsaved (dirty), we should probably warn or save it? 
        // actually if it's dirty, we MUST save the content or we lose work on reload/crash.
        // But the quota error happens because we save EVERYTHING.
        // Compromise: If clean (isUnsaved: false), don't save content.
        // If dirty (isUnsaved: true), we MUST save content.
        // Most files are clean most of the time.
        if (f.path && !f.isUnsaved) {
            return { ...f, content: '' };
        }
        return f;
    });

    // We might still hit quota if user has many large modified files, but this helps significantly.
    // A better long-term solution is a local DB or file-based session, but this fits the current architecture.
    try {
        localStorage.setItem('openFiles', JSON.stringify(filesToSave));
        localStorage.setItem('activeFileId', state.activeFileId || '');
    } catch (e) {
        console.error('Failed to save session:', e);
    }
});
