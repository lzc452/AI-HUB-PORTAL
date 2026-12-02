import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DisplayMode } from "@/store/display-store";

type SourceType = "plugin" | "mcp";

interface SourceUiState {
  display: Record<SourceType, DisplayMode>;
  setDisplay: (type: SourceType, display: DisplayMode) => void;
}

/**
 * 插件与 MCP 各有一套展示偏好，故display 是按类型分开的记录。
 * persist key 属对外契约，改名会让用户本地偏好失效。
 */
export const useSourceStore = create<SourceUiState>()(
  persist(
    (set) => ({
      display: { plugin: "list", mcp: "list" },
      setDisplay: (type, value) =>
        set((state) => ({ display: { ...state.display, [type]: value } })),
    }),
    {
      name: "ai-hub-portal:source-ui",
      partialize: (state) => ({ display: state.display }),
    },
  ),
);