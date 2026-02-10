# The Notepad.

A modern, lightweight code editor built with Tauri, React, and CodeMirror.

## Features

- **Project Explorer**: Navigate files and folders with a collapsible sidebar.
- **Search**: Global search and replace functionality with case sensitivity and whole word matching.
- **Tabs**: Open multiple files in tabs for easy switching.
- **Settings**: Customize your experience with themes (Light/Dark/System), font size, and tab size.
- **Code Editor**: Syntax highlighting, code folding, and line numbers powered by CodeMirror.
- **Markdown Preview**: Real-time preview for Markdown files.

## Tech Stack

- **Frontend**: React, TypeScript, Vite
- **Backend (Shell)**: Tauri (Rust)
- **Editor**: CodeMirror 6 (`@uiw/react-codemirror`)
- **State Management**: Zustand
- **Icons**: Lucide React
- **Styling**: CSS Modules

## Getting Started

### Prerequisites

- Node.js (v18+)
- Rust (for Tauri)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd notepad-plus-plus-plus
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run tauri dev
   ```

4. Build for production:
   ```bash
   npm run tauri build
   ```
