import { Extension } from '@codemirror/state';
import { javascript } from '@codemirror/lang-javascript';
import { java } from '@codemirror/lang-java';
import { rust } from '@codemirror/lang-rust';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { json } from '@codemirror/lang-json';
import { python } from '@codemirror/lang-python';
import { markdown } from '@codemirror/lang-markdown';
import { cpp } from '@codemirror/lang-cpp';
import { xml } from '@codemirror/lang-xml';
import { sql } from '@codemirror/lang-sql';

export const SUPPORTED_LANGUAGES = [
    { name: 'Plain Text', alias: 'txt' },
    { name: 'JavaScript', alias: 'js' },
    { name: 'TypeScript', alias: 'ts' },
    { name: 'Java', alias: 'java' },
    { name: 'Rust', alias: 'rs' },
    { name: 'HTML', alias: 'html' },
    { name: 'CSS', alias: 'css' },
    { name: 'JSON', alias: 'json' },
    { name: 'CSV', alias: 'csv' },
    { name: 'Python', alias: 'py' },
    { name: 'Markdown', alias: 'md' },
    { name: 'C++', alias: 'cpp' },
    { name: 'XML', alias: 'xml' },
    { name: 'XSD', alias: 'xsd' },
    { name: 'SQL', alias: 'sql' },
];

export const getLanguageExtension = (filename: string, language?: string): Extension[] => {
    let ext = language ?
        (SUPPORTED_LANGUAGES.find(l => l.name === language)?.alias || language.toLowerCase())
        : filename.split('.').pop()?.toLowerCase();

    switch (ext) {
        case 'js':
        case 'jsx':
        case 'javascript':
            return [javascript({ jsx: true })];
        case 'ts':
        case 'tsx':
        case 'typescript':
            return [javascript({ jsx: true, typescript: true })];
        case 'java':
            return [java()];
        case 'rs':
        case 'rust':
            return [rust()];
        case 'html':
        case 'htm':
            return [html()];
        case 'css':
        case 'scss':
        case 'less':
            return [css()];
        case 'json':
            return [json()];
        case 'py':
        case 'python':
            return [python()];
        case 'md':
        case 'markdown':
            return [markdown()];
        case 'c':
        case 'cpp':
        case 'h':
        case 'hpp':
        case 'c++':
            return [cpp()];
        case 'xml':
        case 'xsd':
        case 'svg':
            return [xml()];
        case 'sql':
            return [sql()];
        case 'csv':
        default:
            return [];
    }
};
