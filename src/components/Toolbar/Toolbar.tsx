import React from 'react';
import { useStore } from '../../store/useStore';
import { openFile, saveFile, saveFileAs } from '../../utils/FileSystem';
import styles from './Toolbar.module.css';
import { clsx } from 'clsx';
import {
    FilePlus, FolderOpen, Save, SaveAll, Printer,
    Undo2, Redo2, Scissors, Copy, Clipboard,
    ZoomIn, ZoomOut, RotateCcw,
    WrapText, PaintRoller,
    ArrowDownAZ, ArrowDownZA,
    Maximize2, Minimize2, Eye, EyeOff
} from 'lucide-react';

const Toolbar: React.FC = () => {
    const {
        addFile, activeFileId, files, updateFilePath,
        wordWrap, toggleWordWrap,
        isZenMode, toggleZenMode,
        showPreview, togglePreview,
        toggleSort
    } = useStore();
    const activeFile = files.find(f => f.id === activeFileId);

    // --- File Operations ---
    const handleNew = () => {
        addFile({
            id: crypto.randomUUID(),
            name: `Untitled ${files.length + 1}`,
            content: '',
            isUnsaved: false
        });
    };

    const handleOpen = async () => {
        const result = await openFile();
        if (result) {
            addFile({
                id: crypto.randomUUID(),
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
            if (success && updateFilePath) updateFilePath(activeFile.id, activeFile.path, false);
        } else {
            handleSaveAs();
        }
    };

    const handleSaveAs = async () => {
        if (!activeFile) return;
        const result = await saveFileAs(activeFile.content);
        if (result && updateFilePath) {
            updateFilePath(activeFile.id, result.path, false);
        }
    };

    const handleSaveAll = async () => {
        handleSave(); // MVP: Save active only or iterate
    };

    // --- Editor Events ---
    // Since Editor is a sibling, we dispatch custom window events it listens to.

    const dispatchEditorEvent = (action: string, detail?: any) => {
        window.dispatchEvent(new CustomEvent('editor-action', { detail: { action, ...detail } }));
    };

    const handleFormat = () => dispatchEditorEvent('format');
    const handleSortAsc = () => dispatchEditorEvent('sort-lines-asc');
    const handleSortDesc = () => dispatchEditorEvent('sort-lines-desc');

    const handleUndo = () => dispatchEditorEvent('undo');
    const handleRedo = () => dispatchEditorEvent('redo');
    const handleCut = () => dispatchEditorEvent('cut');     // Note: Cut/Copy/Paste often blocked by browser permissions
    const handleCopy = () => dispatchEditorEvent('copy');
    const handlePaste = () => dispatchEditorEvent('paste');
    const handleZoomIn = () => dispatchEditorEvent('zoom-in');
    const handleZoomOut = () => dispatchEditorEvent('zoom-out');
    const handleZoomReset = () => dispatchEditorEvent('zoom-reset');

    const iconSize = 16;

    return (
        <div className={styles.toolbarContainer}>
            {/* File Group */}
            <div className={styles.toolGroup}>
                <div className={styles.toolBtn} onClick={handleNew} title="New" data-testid="new-btn">
                    <FilePlus size={iconSize} />
                </div>
                <div className={styles.toolBtn} onClick={handleOpen} title="Open">
                    <FolderOpen size={iconSize} />
                </div>
                <div className={styles.toolBtn} onClick={handleSave} title="Save" style={{ opacity: activeFile?.isUnsaved ? 1 : 0.7 }}>
                    <Save size={iconSize} />
                </div>
                <div className={styles.toolBtn} onClick={handleSaveAll} title="Save All">
                    <SaveAll size={iconSize} />
                </div>
                <div className={`${styles.toolBtn} ${styles.disabled}`} title="Print (Not Implemented)">
                    <Printer size={iconSize} />
                </div>
            </div>

            <div className={styles.toolGroup}>
                <div className={styles.toolBtn} onClick={handleUndo} title="Undo">
                    <Undo2 size={iconSize} />
                </div>
                <div className={styles.toolBtn} onClick={handleRedo} title="Redo">
                    <Redo2 size={iconSize} />
                </div>
                <div className={styles.separator} />
                <div className={styles.toolBtn} onClick={handleCut} title="Cut">
                    <Scissors size={iconSize} />
                </div>
                <div className={styles.toolBtn} onClick={handleCopy} title="Copy">
                    <Copy size={iconSize} />
                </div>
                <div className={styles.toolBtn} onClick={handlePaste} title="Paste">
                    <Clipboard size={iconSize} />
                </div>
                <div className={styles.separator} />
                <div className={clsx(styles.toolBtn, activeFile?.sortMode === 'asc' && styles.active)} onClick={() => toggleSort('asc')} title="Sort Lines (A-Z)">
                    <ArrowDownAZ size={iconSize} />
                </div>
                <div className={clsx(styles.toolBtn, activeFile?.sortMode === 'desc' && styles.active)} onClick={() => toggleSort('desc')} title="Sort Lines (Z-A)">
                    <ArrowDownZA size={iconSize} />
                </div>
            </div>

            {/* View Group */}
            <div className={styles.toolGroup}>
                <div className={clsx(styles.toolBtn, wordWrap && styles.active)} onClick={toggleWordWrap} title="Toggle Word Wrap">
                    <WrapText size={iconSize} />
                </div>
                <div className={styles.toolBtn} onClick={handleFormat} title="Format Document (Pretty Print)">
                    <PaintRoller size={iconSize} />
                </div>
                <div className={styles.toolBtn} onClick={togglePreview} title="Toggle Markdown Preview">
                    {showPreview ? <EyeOff size={iconSize} /> : <Eye size={iconSize} />}
                </div>
                <div className={styles.separator} />
                <div className={styles.toolBtn} onClick={handleZoomIn} title="Zoom In">
                    <ZoomIn size={iconSize} />
                </div>
                <div className={styles.toolBtn} onClick={handleZoomOut} title="Zoom Out">
                    <ZoomOut size={iconSize} />
                </div>
                <div className={styles.toolBtn} onClick={handleZoomReset} title="Reset Zoom">
                    <RotateCcw size={iconSize} />
                </div>
                <div className={styles.separator} />
                <div className={clsx(styles.toolBtn, isZenMode && styles.active)} onClick={toggleZenMode} title="Toggle Zen Mode">
                    {isZenMode ? <Minimize2 size={iconSize} /> : <Maximize2 size={iconSize} />}
                </div>
            </div>

        </div>
    );
};

export default Toolbar;
