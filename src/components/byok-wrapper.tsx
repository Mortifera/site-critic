"use client";

import { ReactNode } from "react";
import { ByokProvider } from "@/lib/byok-context";
import { ApiKeysModal } from "@/components/api-keys-modal";

export function ByokWrapper({ children }: { children: ReactNode }) {
  return (
    <ByokProvider>
      {children}
      <ApiKeysModal />
    </ByokProvider>
  );
}
