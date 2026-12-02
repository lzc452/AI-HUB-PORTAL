import { create } from "zustand";
import { persist } from "zustand/middleware";

export type DisplayMode = "grid" | "list";

/**
 * 列表页的「网格 / 列表」偏好在 apps / skills 两处结构完全相同，
 * 抽成工厂避免 persist 配置各写一份、改动时漏改 localStorage key。
 *
 * 注意：persist 的 name 一旦改动，用户本地已存的偏好会失效（回落到默认值），
 * 因此 key 名视为对外契约，不要随意重命名。
 */
export function createDisplayStore(storageKey: string) {
  interface DisplayState {
    display: DisplayMode;
    setDisplay: (display: DisplayMode) => void;
  }

  return create<DisplayState>()(
    persist(
      (set) => ({
        display: "list" as const,
        setDisplay: (display) => set({ display }),
      }),
      {
        name: storageKey,
        partialize: (state) => ({ display: state.display }),
      },
    ),
  );
}