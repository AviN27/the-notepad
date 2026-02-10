import React from 'react';
import { useStore } from '../../store/useStore';
import { openFile, saveFile, saveFileAs, openFolder } from '../../utils/FileSystem';
import styles from './MenuBar.module.css';

const MenuBar: React.FC = () => {
    const { addFile, activeFileId, files, updateFilePath, setProjectFolder } = useStore();
    const activeFile = files.find(f => f.id === activeFileId);

    const handleOpen = async () => {
        const result = await openFile();
        if (result) {
            addFile({
                id: crypto.randomUUID(), // Simple ID generation
                name: result.name,
                content: result.content,
                path: result.path,
                isUnsaved: false
            });
        }
    };

    const handleSave = async () => {
        if (!activeFile) return;

        if (activeFile.path) {
            const success = await saveFile(activeFile.path, activeFile.content);
            if (success) {
                // Update file status to saved (we need to add this to store)
                if (updateFilePath) updateFilePath(activeFile.id, activeFile.path, false);
            }
        } else {
            handleSaveAs();
        }
    };

    const handleSaveAs = async () => {
        if (!activeFile) return;
        const result = await saveFileAs(activeFile.content);
        if (result) {
            if (updateFilePath) updateFilePath(activeFile.id, result.path, false);
            // Also update name
        }
    };

    const handleOpenFolder = async () => {
        const result = await openFolder();
        if (result) {
            setProjectFolder(result);
        }
    }

    return (
        <div className={styles.menuBarContainer}>
            {/* Optional: App Icon/Name */}
            <div className={styles.menuLogo}>
                <span style={{ fontWeight: 800, fontSize: '14px', letterSpacing: '-0.5px' }}>The Notepad.</span>
            </div>

            <div className={styles.menuGroup}>
                <div className={styles.menuItem} onClick={handleOpen}>Open File</div>
                <div className={styles.menuItem} onClick={handleOpenFolder}>Open Folder</div>
                <div className={styles.menuItem} onClick={handleSave}>Save</div>
                <div className={styles.menuItem} onClick={handleSaveAs}>Save As...</div>
                <div className={styles.menuItem} onClick={() => useStore.getState().toggleSettings(true)}>Settings</div>
            </div>
            {/* Standard Notepad++ menus: File, Edit, Search, View, Encoding, Language, Settings, Tools, Macro, Run, Plugins, Window, ? */}
        </div>
    );
};

export default MenuBar;
