"use client";

import * as React from "react";
import type { ToastProps } from "@/components/ui/toast";

type ToastInput = Omit<ToastProps, "id"> & {
  id?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
};

type StoredToast = ToastInput & { id: string; open: boolean };

const TOAST_LIMIT = 4;
const TOAST_REMOVE_DELAY = 4000;

const listeners: Array<(toasts: StoredToast[]) => void> = [];
let memoryState: StoredToast[] = [];

function emit() {
  for (const listener of listeners) listener(memoryState);
}

function addToast(toast: ToastInput) {
  const id = toast.id ?? Math.random().toString(36).slice(2);
  memoryState = [{ ...toast, id, open: true }, ...memoryState].slice(0, TOAST_LIMIT);
  emit();
  setTimeout(() => dismiss(id), TOAST_REMOVE_DELAY);
  return id;
}

function dismiss(id: string) {
  memoryState = memoryState.map((t) => (t.id === id ? { ...t, open: false } : t));
  emit();
  setTimeout(() => {
    memoryState = memoryState.filter((t) => t.id !== id);
    emit();
  }, 200);
}

export function toast(input: ToastInput) {
  return addToast(input);
}

export function useToast() {
  const [state, setState] = React.useState<StoredToast[]>(memoryState);
  React.useEffect(() => {
    listeners.push(setState);
    return () => {
      const i = listeners.indexOf(setState);
      if (i > -1) listeners.splice(i, 1);
    };
  }, []);
  return { toasts: state, toast, dismiss };
}
