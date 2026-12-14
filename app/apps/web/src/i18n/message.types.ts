import type messages from "../../messages/hu.json";
export type MessagePaths<T> = {
  [K in keyof T & string]: T[K] extends string
    ? K
    : `${K}.${MessagePaths<T[K]>}`;
}[keyof T & string];
export type MessageKey = MessagePaths<typeof messages>;
export type Translate = {
  (key: MessageKey, values?: Record<string, string | number>): string;
  dynamic: (key: string, values?: Record<string, string | number>) => string;
};
