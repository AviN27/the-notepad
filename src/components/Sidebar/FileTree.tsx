import React, { useState } from 'react';
import { readDirectory } from '../../utils/FileSystem';
import { useStore } from '../../store/useStore';
import { readTextFile } from '@tauri-apps/plugin-fs';
import { ChevronRight, ChevronDown, FileCode, Folder } from 'lucide-react';
import styles from './Sidebar.module.css';

interface FileNode {
    name: string;
    path: string;
    isDirectory: boolean;
    children?: FileNode[];
}

const IGNORED_EXTENSIONS = new Set([
    // Executables/Binaries
    'exe', 'dll', 'so', 'dylib', 'bin', 'msi', 'com', 'iso', 'img',
    // Archives
    'zip', 'tar', 'gz', '7z', 'rar', 'jar',
    // Media
    'jpg', 'jpeg', 'png', 'gif', 'bmp', 'ico', 'svg', 'webp',
    'mp3', 'wav', 'ogg', 'mp4', 'avi', 'mov', 'mkv',
    // Documents/Binary Data
    'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'db', 'sqlite'
]);

const FileTreeNode: React.FC<{ node: FileNode; level: number }> = ({ node, level }) => {
    const [expanded, setExpanded] = useState(false);
    const [children, setChildren] = useState<FileNode[]>([]);
    const { addFile } = useStore();

    const handleToggle = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (node.isDirectory) {
            if (!expanded && children.length === 0) {
                // Load children if not loaded
                const entries = await readDirectory(node.path);

                // Map and Filter entries
                const nodes: FileNode[] = entries
                    .filter((entry: any) => {
                        if (entry.isDirectory) return true;
                        const ext = entry.name.split('.').pop()?.toLowerCase();
                        return ext && !IGNORED_EXTENSIONS.has(ext);
                    })
                    .map((entry: any) => ({
                        name: entry.name,
                        path: `${node.path}/${entry.name}`,
                        isDirectory: entry.isDirectory,
                    }))
                    .sort((a, b) => {
                        // Sort folders first
                        if (a.isDirectory && !b.isDirectory) return -1;
                        if (!a.isDirectory && b.isDirectory) return 1;
                        return a.name.localeCompare(b.name);
                    });
                setChildren(nodes);
            }
            setExpanded(!expanded);
        } else {
            // Open file
            try {
                const content = await readTextFile(node.path);
                addFile({
                    id: crypto.randomUUID(),
                    name: node.name,
                    content: content,
                    path: node.path,
                    isUnsaved: false
                });
            } catch (e) {
                console.error(e);
            }
        }
    };

    return (
        <div>
            <div
                style={{
                    paddingLeft: `${level * 10 + 10}px`,
                }}
                className={styles.treeNode}
                onClick={handleToggle}
            >
                <span style={{ marginRight: '5px', display: 'flex', width: '16px', justifyContent: 'center' }}>
                    {node.isDirectory ? (
                        expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                    ) : null}
                </span>
                <span style={{ marginRight: '6px' }}>
                    {node.isDirectory ? <Folder size={15} color="var(--accent-primary)" fill="var(--accent-primary)" fillOpacity={0.2} /> : <FileCode size={15} color="var(--accent-error)" />}
                </span>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {node.name}
                </span>
            </div>
            {expanded && (
                <div>
                    {children.map(child => (
                        <FileTreeNode key={child.path} node={child} level={level + 1} />
                    ))}
                </div>
            )}
        </div>
    );
};

export const FileTree: React.FC<{ path: string; name: string }> = ({ path, name }) => {
    return (
        <div style={{ marginTop: '5px' }}>
            <FileTreeNode
                node={{ name, path, isDirectory: true }}
                level={-1} // Root level
            />
        </div>
    )
}
