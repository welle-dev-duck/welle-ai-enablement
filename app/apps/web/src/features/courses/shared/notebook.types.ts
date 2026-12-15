import type { ReactNode } from "react";
export const sceneNames = {
  term: "Terminal",
  diff: "Változások",
  chat: "Beszélgetés",
  path: "Folyamat",
  files: "Munkafüzet",
  bars: "Összehasonlítás",
} as const;
export type Scene = keyof typeof sceneNames;
export type Lab =
  | {
      kind: "number";
      title: string;
      label: string;
      min: number;
      start: number;
      results: [number, string][];
    }
  | {
      kind: "select";
      title: string;
      task: string;
      items: [string, number, string][];
      explanation: string;
    }
  | {
      kind: "folder" | "migration" | "tickets" | "decision" | "rating";
      title: string;
    };
export type NoteSection = { key: string; name: string; body: ReactNode };
export type Notebook =
  | { type: "intro"; intro: ReactNode; parts: NoteSection[]; tree: ReactNode }
  | { type: Scene; lab?: Lab };
