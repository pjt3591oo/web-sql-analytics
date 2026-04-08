import { create } from 'zustand'
import type { AnimationState } from '../types/animation'

export type TabType = 'results' | 'plan' | 'btree' | 'comparison'

interface UiState {
  activeTab: TabType
  sidebarOpen: boolean
  animation: AnimationState

  setActiveTab: (tab: TabType) => void
  toggleSidebar: () => void
  setAnimation: (animation: Partial<AnimationState>) => void
  resetAnimation: () => void
}

const defaultAnimation: AnimationState = {
  isPlaying: false,
  currentStep: 0,
  totalSteps: 0,
  speed: 1,
  mode: 'btree-scan',
}

export const useUiStore = create<UiState>((set) => ({
  activeTab: 'results',
  sidebarOpen: true,
  animation: defaultAnimation,

  setActiveTab: (activeTab) => set({ activeTab }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setAnimation: (partial) =>
    set((s) => ({ animation: { ...s.animation, ...partial } })),
  resetAnimation: () => set({ animation: defaultAnimation }),
}))
