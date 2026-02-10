import React from 'react';
import Tabs from '../components/Tabs/Tabs';
import Editor from '../components/Editor/Editor';
import MenuBar from '../components/MenuBar/MenuBar';
import Sidebar from '../components/Sidebar/Sidebar';
import { useStore } from '../store/useStore';
import StatusBar from '../components/StatusBar/StatusBar';
import styles from './MainLayout.module.css';
import Toolbar from '../components/Toolbar/Toolbar';
import SettingsModal from '../components/Settings/SettingsModal';

const MainLayout: React.FC = () => {
    const { toggleSearch, setSearchMode, isZenMode, toggleZenMode } = useStore();

    // Helper functions removed as logic is now in useEffect

    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const isCtrl = e.ctrlKey || e.metaKey;
            if (!isCtrl) return;

            const key = e.key.toLowerCase();
            if (!['f', 's', 'o'].includes(key)) return;

            e.preventDefault();
            const state = useStore.getState();
            // find active file from FRESH state
            const currentActiveFile = state.files.find(f => f.id === state.activeFileId);

            switch (key) {
                case 'f':
                    setSearchMode('find');
                    toggleSearch(true);
                    break;
                case 'h': // Standard Replace shortcut
                    setSearchMode('replace');
                    toggleSearch(true);
                    break;
                case 's':
                    if (currentActiveFile) {
                        if (currentActiveFile.path) {
                            import('../utils/FileSystem').then(async ({ saveFile }) => {
                                const success = await saveFile(currentActiveFile.path!, currentActiveFile.content);
                                if (success) {
                                    state.updateFilePath(currentActiveFile.id, currentActiveFile.path!, false);
                                }
                            });
                        } else {
                            import('../utils/FileSystem').then(async ({ saveFileAs }) => {
                                const result = await saveFileAs(currentActiveFile.content);
                                if (result) {
                                    state.updateFilePath(currentActiveFile.id, result.path, false);
                                }
                            });
                        }
                    }
                    break;
                case 'o':
                    import('../utils/FileSystem').then(async ({ openFile }) => {
                        const result = await openFile();
                        if (result) {
                            state.addFile({
                                id: crypto.randomUUID(),
                                name: result.name,
                                content: result.content,
                                path: result.path,
                                isUnsaved: false
                            });
                        }
                    });
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);

    }, [toggleSearch]);

    // Session Restore: Reload content for files that were saved without content (clean files)
    React.useEffect(() => {
        const checkAndReloadFiles = async () => {
            const state = useStore.getState();
            const { files, updateFileContent } = state;

            // We need to import readTextFile dynamically since it's a Tauri plugin
            // checking if we are in tauri environment would be good but for now assume yes or fail gracefully
            try {
                const { readTextFile } = await import('@tauri-apps/plugin-fs');

                for (const file of files) {
                    // If file has a path, is marked as clean (not unsaved), and has empty content
                    if (file.path && !file.isUnsaved && file.content === '') {
                        try {
                            // console.log(`Reloading content for ${file.name}`);
                            const content = await readTextFile(file.path);
                            updateFileContent(file.id, content);
                            // updateFileContent sets isUnsaved to true, which we don't want here!
                            // We need a way to update content WITHOUT marking as unsaved.
                            // Let's use updateFilePath to reset the unsaved flag back to false?
                            // Or better: add a specific action for this? 
                            // Re-using updateFilePath(id, path, false) works to reset isUnsaved.
                            state.updateFilePath(file.id, file.path, false);
                        } catch (err) {
                            console.error(`Failed to reload ${file.name}:`, err);
                        }
                    }
                }
            } catch (e) {
                console.error('Failed to initialize session restore:', e);
            }
        };

        checkAndReloadFiles();
    }, []); // Run once on mount



    // ... (useEffect hook) ...

    return (
        <div className={styles.layoutContainer}>
            {!isZenMode && <MenuBar />}
            {!isZenMode && <Toolbar />}

            <div className={styles.contentArea}>
                {!isZenMode && <Sidebar />}
                <div className={styles.mainContent}>
                    {!isZenMode && <Tabs />}
                    <Editor />
                    {!isZenMode && <StatusBar />}
                    <SettingsModal />
                </div>
            </div>

            {isZenMode && (
                <button
                    onClick={toggleZenMode}
                    style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        zIndex: 9999,
                        background: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                    title="Exit Zen Mode (Esc)"
                >
                    Exit Zen Mode
                </button>
            )}
        </div>
    );
};

export default MainLayout;
