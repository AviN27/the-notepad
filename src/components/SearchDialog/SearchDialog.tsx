import React, { useState, useEffect } from 'react';

import { X } from 'lucide-react';
import styles from './SearchDialog.module.css';

// We will emit custom events or use a global store to communicate with CodeMirror
// For now, let's just scaffold the UI and events
export const SEARCH_EVENT = 'editor-search';

const SearchDialog: React.FC = () => {
    // const { isFindReplaceVisible, toggleFindReplace } = useStore();
    const isFindReplaceVisible = false;
    const toggleFindReplace = (_val: boolean) => { };
    const [searchText, setSearchText] = useState('');
    const [replaceText, setReplaceText] = useState('');
    const [matchCase, setMatchCase] = useState(false);
    const [useRegex, setUseRegex] = useState(false);

    // Focus input on open
    useEffect(() => {
        if (isFindReplaceVisible) {
            const input = document.getElementById('search-input');
            if (input) input.focus();
        }
    }, [isFindReplaceVisible]);

    const handleAction = (action: 'find-next' | 'find-prev' | 'replace' | 'replace-all') => {
        window.dispatchEvent(new CustomEvent(SEARCH_EVENT, {
            detail: {
                action,
                searchText,
                replaceText,
                matchCase,
                useRegex
            }
        }));
    };

    if (!isFindReplaceVisible) return null;

    return (
        <div className={styles.searchDialog}>
            <div className={styles.header}>
                <span>Find & Replace</span>
                <X size={14} className={styles.closeBtn} onClick={() => toggleFindReplace(false)} />
            </div>

            <div className={styles.row}>
                <span className={styles.label}>Find what:</span>
                <input
                    id="search-input"
                    type="text"
                    className={styles.input}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAction(e.shiftKey ? 'find-prev' : 'find-next');
                        if (e.key === 'Escape') toggleFindReplace(false);
                    }}
                />
            </div>

            <div className={styles.row}>
                <span className={styles.label}>Replace with:</span>
                <input
                    type="text"
                    className={styles.input}
                    value={replaceText}
                    onChange={(e) => setReplaceText(e.target.value)}
                />
            </div>

            <div className={styles.options}>
                <label className={styles.checkboxLabel}>
                    <input type="checkbox" checked={matchCase} onChange={(e) => setMatchCase(e.target.checked)} />
                    Match case
                </label>
                <label className={styles.checkboxLabel}>
                    <input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} />
                    Regex
                </label>
            </div>

            <div className={styles.actions}>
                <button className={styles.button} onClick={() => handleAction('find-next')}>Find Next</button>
                <button className={styles.button} onClick={() => handleAction('replace')}>Replace</button>
                <button className={styles.button} onClick={() => handleAction('replace-all')}>Replace All</button>
            </div>
        </div>
    );
};

export default SearchDialog;
