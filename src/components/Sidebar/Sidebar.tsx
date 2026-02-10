import React, { useState } from 'react';
import { Files, Search, PanelLeftClose, PanelLeftOpen, FolderOpen, FileText, ArrowDown, ArrowUp, Replace, ArchiveRestore } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../utils/LanguageManager';
import styles from './Sidebar.module.css';
import { clsx } from 'clsx';
import { FileTree } from './FileTree';
import { useStore } from '../../store/useStore';
import { openFolder } from '../../utils/FileSystem';

const Sidebar: React.FC = () => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [activeView, setActiveView] = useState<'explorer' | 'search' | 'settings' | 'tools'>('explorer');
    const {
        projectFolder, setProjectFolder, activeFileId, files, setFileLanguage,
        searchQuery, setSearchQuery, replaceQuery, setReplaceQuery,
        searchOptions, setSearchOptions,
        searchResults, setSearchResults, setScrollToLine
    } = useStore();
    const activeFile = files.find(f => f.id === activeFileId);

    // Search Logic
    React.useEffect(() => {
        if (!activeFile || !searchQuery) {
            setSearchResults([]);
            return;
        }

        const lines = activeFile.content.split('\n');
        const results: { line: number; ch: number; content: string }[] = [];
        const query = searchOptions.caseSensitive ? searchQuery : searchQuery.toLowerCase();

        lines.forEach((lineContent, index) => {
            const checkContent = searchOptions.caseSensitive ? lineContent : lineContent.toLowerCase();

            if (searchOptions.exactMatch) {
                const regex = new RegExp(`\\b${query}\\b`, searchOptions.caseSensitive ? 'g' : 'gi');
                if (regex.test(lineContent)) {
                    results.push({ line: index + 1, ch: 0, content: lineContent });
                }
            } else {
                if (checkContent.includes(query)) {
                    results.push({ line: index + 1, ch: checkContent.indexOf(query), content: lineContent });
                }
            }
        });

        setSearchResults(results);
    }, [searchQuery, searchOptions, activeFile]);

    const toggleSidebar = () => {
        setIsExpanded(!isExpanded);
    };

    const handleViewChange = (view: 'explorer' | 'search' | 'settings' | 'tools') => {
        if (!isExpanded) {
            setIsExpanded(true);
        }
        setActiveView(view);
    };

    const handleOpenFolder = async () => {
        const result = await openFolder();
        if (result) {
            setProjectFolder(result);
            if (!isExpanded) setIsExpanded(true);
            setActiveView('explorer');
        }
    };

    const handleSearchAction = (action: 'find-next' | 'find-prev' | 'replace' | 'replace-all') => {
        window.dispatchEvent(new CustomEvent('editor-search', {
            detail: {
                action,
                searchText: searchQuery,
                replaceText: replaceQuery,
                matchCase: searchOptions.caseSensitive,
                useRegex: false // todo: add regex toggle
            }
        }));
    };

    return (
        <div className={clsx(styles.sidebarContainer, isExpanded && styles.expanded)}>
            {/* ... (keep header) ... */}
            <div className={styles.sidebarHeader}>
                <div
                    className={styles.collapseBtn}
                    onClick={toggleSidebar}
                    title={isExpanded ? "Collapse Sidebar" : "Expand Sidebar"}
                >
                    {isExpanded ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
                </div>
            </div>

            {/* Navigation Items */}
            <div
                className={clsx(styles.navItem, activeView === 'explorer' && isExpanded && styles.active)}
                onClick={() => handleViewChange('explorer')}
                data-label="Explorer"
                title="Explorer"
            >
                <div className={styles.navIcon}><Files size={20} /></div>
                {isExpanded && <span className={styles.navLabel}>Explorer</span>}
            </div>

            <div
                className={clsx(styles.navItem, activeView === 'search' && isExpanded && styles.active)}
                onClick={() => { if (!isExpanded) setIsExpanded(true); setActiveView('search'); }}
                data-label="Search"
                title="Search"
            >
                <div className={styles.navIcon}><Search size={20} /></div>
                {isExpanded && <span className={styles.navLabel}>Search</span>}
            </div>

            <div
                className={clsx(styles.navItem, activeView === 'tools' && isExpanded && styles.active)}
                onClick={() => handleViewChange('tools')}
                data-label="Document Info"
                title="Document Info"
            >
                <div className={styles.navIcon}><FileText size={20} /></div> {/* Assuming FileText or similar exists */}
                {isExpanded && <span className={styles.navLabel}>Document Info</span>}
            </div>




            {/* Content Body (Visible when expanded) */}
            <div className={styles.sidebarBody}>
                {isExpanded && activeView === 'explorer' && (
                    <div style={{ padding: '0 10px' }}>
                        {/* ... (keep explorer content) ... */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#6b7280', textTransform: 'uppercase' }}>
                                {projectFolder ? projectFolder.name : 'NO FOLDER'}
                            </span>
                            <div
                                style={{ cursor: 'pointer' }}
                                onClick={(e) => { e.stopPropagation(); handleOpenFolder(); }}
                                title="Open Folder"
                            >
                                <FolderOpen size={14} color="#61afef" />
                            </div>
                        </div>
                        {projectFolder ? (
                            <FileTree key={projectFolder.path} path={projectFolder.path} name={projectFolder.name} />
                        ) : (
                            <div style={{ textAlign: 'center', marginTop: '20px', color: '#6b7280', fontSize: '13px' }}>
                                <p>No folder opened.</p>
                                <button
                                    onClick={handleOpenFolder}
                                    style={{
                                        background: 'transparent',
                                        border: '1px solid #3e4451',
                                        color: '#61afef',
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        marginTop: '10px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Open Folder
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {isExpanded && activeView === 'search' && (
                    <div style={{ padding: '0', display: 'flex', flexDirection: 'column', height: '100%' }}>
                        <div style={{ padding: '10px', borderBottom: '1px solid #181a1f' }}>
                            {/* Search Input Container */}
                            <div style={{ position: 'relative', marginBottom: '10px' }}>
                                <input
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className={styles.searchInput}
                                    style={{ paddingRight: '24px' }} // Keep for X button
                                    placeholder="Search files..."
                                    onClick={(e) => e.stopPropagation()}
                                    onFocus={() => setActiveView('search')}
                                />
                                {searchQuery && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setSearchQuery(''); }}
                                        style={{
                                            position: 'absolute',
                                            right: '5px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#9da5b4',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: '2px',
                                            borderRadius: '50%'
                                        }}
                                        title="Clear Search"
                                        onMouseEnter={(e) => e.currentTarget.style.color = '#e06c75'}
                                        onMouseLeave={(e) => e.currentTarget.style.color = '#9da5b4'}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="18" y1="6" x2="6" y2="18"></line>
                                            <line x1="6" y1="6" x2="18" y2="18"></line>
                                        </svg>
                                    </button>
                                )}
                            </div>

                            {/* Toggle Buttons */}
                            <div style={{ display: 'flex', gap: '5px', marginBottom: '10px' }}>
                                <button
                                    onClick={() => setSearchOptions({ ...searchOptions, caseSensitive: !searchOptions.caseSensitive })}
                                    style={{
                                        flex: 1, backgroundColor: searchOptions.caseSensitive ? '#4d78cc' : '#21252b',
                                        border: '1px solid #181a1f', color: searchOptions.caseSensitive ? '#fff' : '#9da5b4',
                                        fontSize: '11px', padding: '6px', cursor: 'pointer', borderRadius: '3px',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px'
                                    }}
                                    title="Match Case"
                                >
                                    <span style={{ fontWeight: 'bold' }}>Aa</span> Match Case
                                </button>
                                <button
                                    onClick={() => setSearchOptions({ ...searchOptions, exactMatch: !searchOptions.exactMatch })}
                                    style={{
                                        flex: 1, backgroundColor: searchOptions.exactMatch ? '#4d78cc' : '#21252b',
                                        border: '1px solid #181a1f', color: searchOptions.exactMatch ? '#fff' : '#9da5b4',
                                        fontSize: '11px', padding: '6px', cursor: 'pointer', borderRadius: '3px',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px'
                                    }}
                                    title="Match Whole Word"
                                >
                                    <span style={{ fontWeight: 'bold' }}>|ab|</span> Whole Word
                                </button>
                            </div>

                            {/* Replace Input (Always Visible) */}
                            <div style={{ position: 'relative', marginBottom: '10px' }}>
                                <input
                                    value={replaceQuery}
                                    onChange={(e) => setReplaceQuery(e.target.value)}
                                    className={styles.searchInput}
                                    placeholder="Replace with..."
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>

                            {/* Action Buttons */}
                            <div style={{ display: 'flex', gap: '5px', marginBottom: '10px', flexWrap: 'wrap' }}>
                                <button className={styles.actionBtn} onClick={() => handleSearchAction('find-prev')} title="Find Previous">
                                    <ArrowUp size={14} />
                                </button>
                                <button className={styles.actionBtn} onClick={() => handleSearchAction('find-next')} title="Find Next">
                                    <ArrowDown size={14} />
                                </button>
                                <button className={styles.actionBtn} onClick={() => handleSearchAction('replace')} title="Replace">
                                    <Replace size={14} />
                                </button>
                                <button className={styles.actionBtn} onClick={() => handleSearchAction('replace-all')} title="Replace All">
                                    <ArchiveRestore size={14} />
                                </button>
                            </div>

                            {activeFile ? (
                                <div style={{ color: '#9da5b4', fontSize: '11px' }}>
                                    {searchResults.length} results in {activeFile.name}
                                </div>
                            ) : (<div style={{ color: '#9da5b4', fontSize: '11px' }}>No active file</div>)}
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', padding: '0' }}>
                            {searchResults.map((result, index) => (
                                <div
                                    key={index}
                                    onClick={() => setScrollToLine(result.line)}
                                    className={styles.searchResultItem}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--accent-primary)', fontSize: '11px' }}>Line {result.line}</span>
                                    </div>
                                    <div style={{
                                        color: 'var(--text-secondary)', fontSize: '12px', whiteSpace: 'nowrap',
                                        overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'monospace'
                                    }}>
                                        {result.content.trim()}
                                    </div>
                                </div>
                            ))}
                            {searchQuery && searchResults.length === 0 && (
                                <div style={{ padding: '20px', textAlign: 'center', color: '#6b7280', fontSize: '13px' }}>
                                    No results found
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {isExpanded && activeView === 'tools' && (
                    <div style={{ padding: '20px 15px', color: '#d7dae0' }}>
                        <h3 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '15px', color: '#6b7280' }}>Document Properties</h3>

                        {activeFile ? (
                            <>
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px', color: '#9da5b4' }}>Language Mode</label>
                                    <select
                                        className={styles.languageSelect}
                                        value={activeFile.language || SUPPORTED_LANGUAGES.find(l => l.alias === activeFile.name.split('.').pop()?.toLowerCase())?.name || 'Plain Text'}
                                        onChange={(e) => setFileLanguage(activeFile.id, e.target.value)}
                                    >
                                        {SUPPORTED_LANGUAGES.map(lang => (
                                            <option key={lang.alias} value={lang.name}>{lang.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <div><span style={{ color: '#6b7280' }}>Name:</span> {activeFile.name}</div>
                                    <div><span style={{ color: '#6b7280' }}>Path:</span> <span style={{ fontSize: '11px', wordBreak: 'break-all' }}>{activeFile.path || 'Unsaved'}</span></div>
                                    <div><span style={{ color: '#6b7280' }}>Size:</span> {activeFile.content.length} characters</div>
                                    <div><span style={{ color: '#6b7280' }}>Lines:</span> {activeFile.content.split('\n').length}</div>
                                </div>
                            </>
                        ) : (
                            <div style={{ color: '#6b7280', fontStyle: 'italic' }}>No active file</div>
                        )}
                    </div>
                )}


            </div>
        </div >
    );
};

export default Sidebar;
