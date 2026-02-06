"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { StoredKeys, getKeys, saveKeys, clearKeys } from "./api-keys";

interface ByokConfig {
  needsKeys: boolean;
  needsUrlboxSecret: boolean;
  needsGeminiKey: boolean;
}

interface ByokContextValue {
  isByok: boolean;
  configLoaded: boolean;
  config: ByokConfig | null;
  keys: StoredKeys | null;
  isModalOpen: boolean;
  promptForKeys: () => void;
  submitKeys: (keys: StoredKeys) => Promise<void>;
  resetKeys: () => Promise<void>;
  closeModal: () => void;
  getKeyHeaders: () => Record<string, string>;
}

const ByokContext = createContext<ByokContextValue | null>(null);

export function ByokProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ByokConfig | null>(null);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [keys, setKeys] = useState<StoredKeys | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch config on mount
  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data: ByokConfig) => {
        setConfig(data);
        setConfigLoaded(true);
      })
      .catch(() => {
        setConfig({ needsKeys: false, needsUrlboxSecret: false, needsGeminiKey: false });
        setConfigLoaded(true);
      });
  }, []);

  // Load stored keys on mount
  useEffect(() => {
    getKeys().then((stored) => {
      if (stored) setKeys(stored);
    });
  }, []);

  const isByok = config?.needsKeys ?? false;

  const promptForKeys = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const submitKeys = useCallback(async (newKeys: StoredKeys) => {
    await saveKeys(newKeys);
    setKeys(newKeys);
    setIsModalOpen(false);
  }, []);

  const resetKeys = useCallback(async () => {
    await clearKeys();
    setKeys(null);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const getKeyHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = {};
    if (keys?.urlboxSecret) headers["x-urlbox-secret"] = keys.urlboxSecret;
    if (keys?.geminiApiKey) headers["x-gemini-api-key"] = keys.geminiApiKey;
    return headers;
  }, [keys]);

  return (
    <ByokContext.Provider
      value={{
        isByok,
        configLoaded,
        config,
        keys,
        isModalOpen,
        promptForKeys,
        submitKeys,
        resetKeys,
        closeModal,
        getKeyHeaders,
      }}
    >
      {children}
    </ByokContext.Provider>
  );
}

export function useByok() {
  const context = useContext(ByokContext);
  if (!context) {
    throw new Error("useByok must be used within a ByokProvider");
  }
  return context;
}
