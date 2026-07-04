"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "planora_current_user";
const DEFAULT_USER = "관리자";

export function useCurrentUser(): string {
  const [user, setUser] = useState<string>(DEFAULT_USER);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setUser(stored);
  }, []);

  return user;
}

export function setCurrentUser(name: string) {
  localStorage.setItem(STORAGE_KEY, name);
}
