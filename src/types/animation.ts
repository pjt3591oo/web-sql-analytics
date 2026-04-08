export interface AnimationState {
  isPlaying: boolean
  currentStep: number
  totalSteps: number
  speed: number
  mode: 'plan-flow' | 'btree-scan' | 'comparison'
}
