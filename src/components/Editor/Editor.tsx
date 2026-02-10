import React, { useEffect, useRef } from 'react';
import CodeMirror, { ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { oneDark } from '@codemirror/theme-one-dark';
import { useStore } from '../../store/useStore';
import styles from './Editor.module.css';
import { SearchQuery } from '@codemirror/search';
import { EditorView } from '@codemirror/view';
import { indentSelection } from '@codemirror/commands';
import { getLanguageExtension } from '../../utils/LanguageManager';
import MarkdownPreview from '../MarkdownPreview/MarkdownPreview';

import { foldGutter } from '@codemirror/language';

// Constants
const SEARCH_EVENT = 'editor-search';

const customFoldGutter = foldGutter({
    markerDOM: (open) => {
        const span = document.createElement("span");
        span.textContent = open ? "-" : "+";
        span.style.fontSize = "16px";
        span.style.fontWeight = "bold";
        span.style.cursor = "pointer";
        span.style.color = "var(--text-primary)";
        span.style.lineHeight = "1";
        span.style.display = "inline-block";
        return span;
    }
});

const Editor: React.FC = () => {
    const { files, activeFileId, updateFileContent, wordWrap, showPreview, fontSize, theme } = useStore();
    const activeFile = files.find((f) => f.id === activeFileId);
    const editorRef = useRef<ReactCodeMirrorRef>(null);

    // Initial check for active file
    if (!activeFile) return <div className={styles.editorContainer} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280' }}>No file open</div>;

    const onChange = React.useCallback((value: string) => {
        updateFileContent(activeFile.id, value);
    }, [activeFile.id, updateFileContent]);

    // Handle scroll to line from Sidebar Search
    const { scrollToLine, setScrollToLine } = useStore();
    useEffect(() => {
        if (scrollToLine !== null && editorRef.current?.view) {
            const view = editorRef.current.view;
            try {
                const line = view.state.doc.line(scrollToLine);
                view.dispatch({
                    effects: EditorView.scrollIntoView(line.from, { y: 'center' }),
                    selection: { anchor: line.from, head: line.to }
                });
                view.focus();
            } catch (e) {
                console.error("Scroll error:", e);
            }
            setScrollToLine(null);
        }
    }, [scrollToLine]);


    const languageExtension = React.useMemo(() => {
        return getLanguageExtension(activeFile.name, activeFile.language);
    }, [activeFile.name, activeFile.language]);

    // Handle Search Events
    useEffect(() => {
        const handleSearch = (e: Event) => {
            const customEvent = e as CustomEvent;
            const { action, searchText, replaceText, matchCase, useRegex } = customEvent.detail;
            const view = editorRef.current?.view;

            if (!view) return;

            const query = new SearchQuery({
                search: searchText,
                caseSensitive: matchCase,
                regexp: useRegex,
                replace: replaceText
            });

            // Dispatch search command based on action
            switch (action) {
                case 'find-next':
                    performSearch(view, query, action);
                    break;
                case 'find-prev':
                    performSearch(view, query, action);
                    break;
                case 'replace':
                    performSearch(view, query, action);
                    break;
                case 'replace-all':
                    performSearch(view, query, 'replace-all');
                    break;
            }
        };

        const handleEditorAction = (e: Event) => {
            const customEvent = e as CustomEvent;
            const { action } = customEvent.detail;
            const view = editorRef.current?.view;

            if (!view) return;

            switch (action) {
                case 'undo':
                    import('@codemirror/commands').then(({ undo }) => undo(view));
                    break;
                case 'redo':
                    import('@codemirror/commands').then(({ redo }) => redo(view));
                    break;
                case 'cut':
                    // view.focus(); document.execCommand('cut'); // Deprecated but often works, or use CM clipboard
                    // Better to rely on native focus + user action, or clipboard API if allowed.
                    // For now, let's try focusing and using standard Clipboard API if possible or just focus.
                    view.focus();
                    break;
                case 'copy':
                    view.focus();
                    break;
                case 'paste':
                    view.focus();
                    navigator.clipboard.readText().then(text => {
                        view.dispatch(view.state.replaceSelection(text));
                    }).catch(err => console.error('Failed to read clipboard', err));
                    break;
                case 'zoom-in':
                    // Quick font size hack or CM extension?
                    // Easiest is to modify the container style fontSize
                    const currentSize = parseFloat(getComputedStyle(view.dom).fontSize);
                    view.dom.style.fontSize = `${currentSize + 1}px`;
                    break;
                case 'zoom-out':
                    const currentSizeOut = parseFloat(getComputedStyle(view.dom).fontSize);
                    view.dom.style.fontSize = `${Math.max(8, currentSizeOut - 1)}px`;
                    break;
                case 'zoom-reset':
                    view.dom.style.fontSize = ''; // Reset to CSS default
                    break;
                case 'format':
                    const currentLang = activeFile?.name.split('.').pop()?.toLowerCase();
                    const docText = view.state.doc.toString();
                    if (currentLang === 'json') {
                        try {
                            const formatted = JSON.stringify(JSON.parse(docText), null, 2);
                            view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: formatted } });
                        } catch (e) { console.error('Invalid JSON'); }
                    } else {
                        const len = view.state.doc.length;
                        view.dispatch({ selection: { anchor: 0, head: len } });
                        indentSelection(view);
                        view.dispatch({ selection: { anchor: 0, head: 0 } });
                    }
                    break;
                case 'goto-line':
                    const lineStr = window.prompt("Go to Line:");
                    if (lineStr) {
                        const lineNum = parseInt(lineStr, 10);
                        if (!isNaN(lineNum)) {
                            const line = view.state.doc.line(Math.max(1, Math.min(lineNum, view.state.doc.lines)));
                            view.dispatch({ selection: { anchor: line.from }, scrollIntoView: true, effects: EditorView.scrollIntoView(line.from, { y: "center" }) });
                            view.focus();
                        }
                    }
                    break;

            }
        };

        window.addEventListener(SEARCH_EVENT, handleSearch);
        window.addEventListener('editor-action', handleEditorAction);
        return () => {
            window.removeEventListener(SEARCH_EVENT, handleSearch);
            window.removeEventListener('editor-action', handleEditorAction);
        };
    }, [activeFileId]);

    const performSearch = (view: EditorView, query: SearchQuery, action: string) => {
        let cursor = query.getCursor(view.state);

        if (action === 'replace-all') {
            const changes = [];
            let match = cursor.next();
            while (!match.done) {
                changes.push({ from: match.value.from, to: match.value.to, insert: query.replace || '' });
                match = cursor.next();
            }
            if (changes.length) view.dispatch({ changes });
            return;
        }

        let match = cursor.next();
        let firstMatch = null;
        let found = false;
        const currentPos = view.state.selection.main.head;

        while (!match.done) {
            if (!firstMatch) firstMatch = match.value;
            if (match.value.from >= currentPos) {
                view.dispatch({
                    selection: { anchor: match.value.from, head: match.value.to },
                    scrollIntoView: true
                });
                found = true;
                if (action === 'replace') {
                    view.dispatch({
                        changes: { from: match.value.from, to: match.value.to, insert: query.replace },
                        selection: { anchor: match.value.from, head: match.value.from + query.replace.length },
                        scrollIntoView: true
                    });
                }
                break;
            }
            match = cursor.next();
        }

        if (!found && firstMatch) {
            view.dispatch({
                selection: { anchor: firstMatch.from, head: firstMatch.to },
                scrollIntoView: true
            });
        }
    };

    return (
        <div className={styles.editorContainer}>
            <div className={styles.editorPane}>
                <CodeMirror
                    ref={editorRef}
                    value={activeFile.content}
                    height="100%"
                    theme={theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches) ? oneDark : 'light'}

                    onChange={onChange}
                    onUpdate={(update) => {
                        if (update.selectionSet) {
                            const state = update.state;
                            const head = state.selection.main.head;
                            const line = state.doc.lineAt(head);
                            useStore.getState().setCursorPosition({
                                line: line.number,
                                col: head - line.from + 1
                            });
                        }
                    }}
                    style={{ fontSize: `${fontSize}px` }}
                    basicSetup={{
                        lineNumbers: true,
                        foldGutter: false,
                        dropCursor: true,
                        allowMultipleSelections: true,
                        indentOnInput: true,
                        highlightActiveLine: true,
                    }}
                    extensions={[
                        ...languageExtension,
                        wordWrap ? EditorView.lineWrapping : [],
                        customFoldGutter
                    ]}
                />
            </div>
            {showPreview && (
                <div className={styles.previewPane}>
                    <MarkdownPreview content={activeFile.content} />
                </div>
            )}
        </div>
    );
};

export default Editor;
