import React from 'react';
import { useStore } from '../../store/useStore';
import styles from './StatusBar.module.css';
import { SUPPORTED_LANGUAGES } from '../../utils/LanguageManager';

const StatusBar: React.FC = () => {
    const { cursorPosition, activeFileId, files, setFileLanguage } = useStore();
    const activeFile = files.find(f => f.id === activeFileId);

    // Determine basic language from extension or override
    const currentLanguage = React.useMemo(() => {
        if (!activeFile) return 'No File';
        if (activeFile.language) return activeFile.language;

        const ext = activeFile.name.split('.').pop()?.toLowerCase();
        const found = SUPPORTED_LANGUAGES.find(l => l.alias === ext || l.name.toLowerCase() === ext);
        return found ? found.name : 'Plain Text';
    }, [activeFile]);

    const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        if (activeFileId) {
            setFileLanguage(activeFileId, e.target.value);
        }
    };

    return (
        <div className={styles.statusBarContainer}>
            <div className={styles.leftSection}>
                <div className={styles.statusItem} style={{ position: 'relative' }}>
                    {/* Transparent select overlay for "Material" feel without custom dropdown component overhead */}
                    <select
                        className={styles.languageSelect}
                        value={currentLanguage}
                        onChange={handleLanguageChange}
                        disabled={!activeFile}
                    >
                        {SUPPORTED_LANGUAGES.map(lang => (
                            <option key={lang.alias} value={lang.name}>{lang.name}</option>
                        ))}
                    </select>
                    <span className={styles.languageLabel}>{currentLanguage}</span>
                </div>
            </div>

            <div className={styles.rightSection}>
                <div className={styles.statusItem}>
                    Ln {cursorPosition.line}, Col {cursorPosition.col}
                </div>
                <div className={styles.statusItem}>
                    UTF-8
                </div>
                <div className={styles.statusItem}>
                    Windows (CRLF)
                </div>
            </div>
        </div>
    );
};

export default StatusBar;
