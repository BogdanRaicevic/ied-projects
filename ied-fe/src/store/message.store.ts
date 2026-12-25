import { create } from "zustand";

export type Message = {
  id: number;
  severity: "success" | "error";
  text: string;
};

type MessageStore = {
  messages: Message[];
  showMessage: (severity: Message["severity"], text: string) => void;
  removeMessage: (id: number) => void;
};

let nextId = 0;

export const useMessageStore = create<MessageStore>((set) => ({
  messages: [],
  showMessage: (severity, text) =>
    set(({ messages }) => ({
      messages: [...messages, { id: nextId++, severity, text }],
    })),
  removeMessage: (id) =>
    set(({ messages }) => ({
      messages: messages.filter((message) => message.id !== id),
    })),
}));
