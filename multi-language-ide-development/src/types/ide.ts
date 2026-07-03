export type Language = "python" | "c" | "cpp" | "java" | "javascript" | "typescript" | "html" | "css" | "json" | "markdown" | "rust" | "sql";

export type Theme = "dark" | "light" | "high-contrast";

export interface IDEFile {
  id: string;
  name: string;
  language: Language;
  content: string;
  shareId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface EditorSettings {
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  lineNumbers: boolean;
  minimap: boolean;
  autoSave: boolean;
}
