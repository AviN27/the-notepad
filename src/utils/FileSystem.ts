import { readTextFile, writeTextFile, readDir } from '@tauri-apps/plugin-fs';
import { open, save, message } from '@tauri-apps/plugin-dialog';

export const openFile = async (): Promise<{ name: string; content: string; path: string } | null> => {
    try {
        const selected = await open({
            multiple: false,
            filters: [{
                name: 'Text Files',
                extensions: ['txt', 'js', 'ts', 'rs', 'html', 'css', 'json', 'md']
            }]
        });

        if (selected && typeof selected === 'string') {
            const content = await readTextFile(selected);
            const name = selected.split(/[\/\\]/).pop() || selected;
            return { name, content, path: selected };
        }
        return null;
    } catch (err) {
        console.error('Failed to open file:', err);
        await message(`Failed to open file: ${err}`, { title: 'Error', kind: 'error' });
        return null;
    }
};

export const saveFile = async (path: string, content: string): Promise<boolean> => {
    try {
        await writeTextFile(path, content);
        return true;
    } catch (err) {
        console.error('Failed to save file:', err);
        await message(`Failed to save file:\n${path}\n\nError: ${JSON.stringify(err)}`, { title: 'Save Error', kind: 'error' });
        return false;
    }
};

export const saveFileAs = async (content: string): Promise<{ name: string; path: string } | null> => {
    try {
        const path = await save({
            filters: [{
                name: 'Text Files',
                extensions: ['txt', 'js', 'ts', 'rs', 'html', 'css', 'json', 'md']
            }]
        });

        if (path) {
            try {
                await writeTextFile(path, content);
                const name = path.split(/[\/\\]/).pop() || path;
                return { name, path };
            } catch (writeErr) {
                await message(`Failed to write to file:\n${path}\n\nError: ${JSON.stringify(writeErr)}`, { title: 'Write Error', kind: 'error' });
                return null;
            }
        }
        return null;
    } catch (err) {
        console.error('Failed to save file as:', err);
        await message(`Failed to save file as: ${err}`, { title: 'Error', kind: 'error' });
        return null;
    }
};

export const openFolder = async (): Promise<{ path: string; name: string } | null> => {
    try {
        const selected = await open({
            directory: true,
            multiple: false
        });
        if (selected && typeof selected === 'string') {
            const name = selected.split(/[\/\\]/).pop() || selected;
            return { path: selected, name };
        }
        return null;
    } catch (err) {
        console.error('Failed to open folder:', err);
        return null;
    }
}

export const readDirectory = async (path: string) => {
    try {
        const entries = await readDir(path);
        return entries;
    } catch (err) {
        console.error('Failed to read directory:', err);
        return [];
    }
}
