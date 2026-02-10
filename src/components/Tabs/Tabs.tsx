import React from 'react';
import { useStore } from '../../store/useStore';
import { X } from 'lucide-react';
import styles from './Tabs.module.css';
import { clsx } from 'clsx';

const Tabs: React.FC = () => {
    const {
        files, activeFileId, setActiveFile, closeFile,
        duplicateFile, closeOtherFiles, closeAllFiles, closeFilesLeft, closeFilesRight
    } = useStore();

    const [contextMenu, setContextMenu] = React.useState<{ visible: boolean; x: number; y: number; fileId: string | null }>({
        visible: false,
        x: 0,
        y: 0,
        fileId: null
    });

    const handleContextMenu = (e: React.MouseEvent, fileId: string) => {
        e.preventDefault();
        setContextMenu({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            fileId: fileId
        });
    };

    const closeContextMenu = () => {
        if (contextMenu.visible) {
            setContextMenu({ ...contextMenu, visible: false, fileId: null });
        }
    };

    React.useEffect(() => {
        const handleClick = () => closeContextMenu();
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, [contextMenu.visible]);


    return (
        <div className={styles.tabsContainer}>
            {files.map((file) => (
                <div
                    key={file.id}
                    className={clsx(styles.tab, file.id === activeFileId && styles.active)}
                    onClick={() => setActiveFile(file.id)}
                    onContextMenu={(e) => handleContextMenu(e, file.id)}
                >
                    <span>{file.name}</span>
                    {file.isUnsaved && <div className={styles.unsaved} />}
                    <div
                        className={styles.closeBtn}
                        onClick={(e) => {
                            e.stopPropagation();
                            closeFile(file.id);
                        }}
                    >
                        <X size={14} />
                    </div>
                </div>
            ))}

            {/* Context Menu */}
            {contextMenu.visible && contextMenu.fileId && (
                <div
                    className={styles.contextMenu}
                    style={{ top: contextMenu.y, left: contextMenu.x }}
                    onClick={(e) => e.stopPropagation()} // Prevent closing when clicking menu itself
                >
                    <div className={styles.menuItem} onClick={() => { duplicateFile(contextMenu.fileId!); closeContextMenu(); }}>
                        Duplicate
                    </div>
                    <div className={styles.separator} />
                    <div className={styles.menuItem} onClick={() => { closeFile(contextMenu.fileId!); closeContextMenu(); }}>
                        Close
                    </div>
                    <div className={styles.menuItem} onClick={() => { closeOtherFiles(contextMenu.fileId!); closeContextMenu(); }}>
                        Close Others
                    </div>
                    <div className={styles.menuItem} onClick={() => { closeFilesRight(contextMenu.fileId!); closeContextMenu(); }}>
                        Close to the Right
                    </div>
                    <div className={styles.menuItem} onClick={() => { closeFilesLeft(contextMenu.fileId!); closeContextMenu(); }}>
                        Close to the Left
                    </div>
                    <div className={styles.separator} />
                    <div className={styles.menuItem} onClick={() => { closeAllFiles(); closeContextMenu(); }}>
                        Close All
                    </div>
                </div>
            )}
        </div>
    );
};

export default Tabs;
