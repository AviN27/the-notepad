import React from 'react';
import { useStore } from '../../store/useStore';
import { X } from 'lucide-react';
import styles from './SettingsModal.module.css';

const SettingsModal: React.FC = () => {
    const {
        isSettingsVisible,
        toggleSettings,
        fontSize,
        setFontSize,
        theme,
        setTheme,
        tabSize,
        setTabSize,
        wordWrap,
        toggleWordWrap
    } = useStore();

    if (!isSettingsVisible) return null;

    return (
        <div className={styles.settingsOverlay} onClick={() => toggleSettings(false)}>
            <div className={styles.settingsModal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <span>Settings</span>
                    <X size={18} className={styles.closeBtn} onClick={() => toggleSettings(false)} />
                </div>

                <div className={styles.content}>
                    <div className={styles.section}>
                        <span className={styles.sectionTitle}>Appearance</span>
                        <div className={styles.row}>
                            <span className={styles.label}>Theme</span>
                            <select
                                className={styles.select}
                                value={theme}
                                onChange={(e) => setTheme(e.target.value as any)}
                            >
                                <option value="system">System</option>
                                <option value="dark">Dark</option>
                                <option value="light">Light</option>
                            </select>
                        </div>
                    </div>

                    <div className={styles.section}>
                        <span className={styles.sectionTitle}>Editor</span>
                        <div className={styles.row}>
                            <span className={styles.label}>Font Size</span>
                            <input
                                type="number"
                                className={styles.input}
                                value={fontSize}
                                onChange={(e) => setFontSize(Number(e.target.value))}
                                style={{ width: '60px' }}
                                min={8}
                                max={32}
                            />
                        </div>
                        <div className={styles.row}>
                            <span className={styles.label}>Tab Size</span>
                            <select
                                className={styles.select}
                                value={tabSize}
                                onChange={(e) => setTabSize(Number(e.target.value))}
                            >
                                <option value={2}>2 spaces</option>
                                <option value={4}>4 spaces</option>
                                <option value={8}>8 spaces</option>
                            </select>
                        </div>
                        <div className={styles.row}>
                            <label className={styles.checkboxLabel}>
                                <input
                                    type="checkbox"
                                    checked={wordWrap}
                                    onChange={toggleWordWrap}
                                />
                                Word Wrap
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
