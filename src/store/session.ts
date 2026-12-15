"use client";

import { create } from "zustand";

interface SessionState {
  /** "unknown" until the server has said who is visiting. */
  status: "unknown" | "guest" | "member";
  email: string;
  isAdmin: boolean;
}

/** What the screen shows about the visitor. It grants nothing: the server checks every request itself. */
export const useSessionStore = create<SessionState>()(() => ({ status: "unknown", email: "", isAdmin: false }));
