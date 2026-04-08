import { useUiStore } from '../../store/uiStore'
import type { ScanPath, ScanStep } from '../../types/btree'

interface Props {
  scanPath: ScanPath
  currentStep: ScanStep | null
}

export function AnimationControls({ scanPath, currentStep }: Props) {
  const { animation, setAnimation } = useUiStore()

  const handlePlayPause = () => {
    if (animation.currentStep >= scanPath.steps.length) {
      setAnimation({ currentStep: 0, isPlaying: true })
    } else {
      setAnimation({ isPlaying: !animation.isPlaying })
    }
  }

  const handleStepForward = () => {
    if (animation.currentStep < scanPath.steps.length) {
      setAnimation({ currentStep: animation.currentStep + 1, isPlaying: false })
    }
  }

  const handleStepBack = () => {
    if (animation.currentStep > 0) {
      setAnimation({ currentStep: animation.currentStep - 1, isPlaying: false })
    }
  }

  const handleReset = () => {
    setAnimation({ currentStep: 0, isPlaying: false })
  }

  const handleSpeedChange = (speed: number) => {
    setAnimation({ speed })
  }

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-bg-secondary border-b border-border shrink-0">
      {/* Playback controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={handleReset}
          className="p-1 text-text-secondary hover:text-text-primary transition-colors"
          title="Reset"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M2 3h2v10H2V3zm3 5l7 5V3L5 8z" />
          </svg>
        </button>
        <button
          onClick={handleStepBack}
          className="p-1 text-text-secondary hover:text-text-primary transition-colors"
          title="Step Back"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M6 3v10l-4-5 4-5zm8 0v10l-7-5 7-5z" />
          </svg>
        </button>
        <button
          onClick={handlePlayPause}
          className="p-1.5 bg-accent hover:bg-accent-hover text-white rounded transition-colors"
          title={animation.isPlaying ? 'Pause' : 'Play'}
        >
          {animation.isPlaying ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <rect x="3" y="2" width="4" height="12" rx="1" />
              <rect x="9" y="2" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 2l10 6-10 6V2z" />
            </svg>
          )}
        </button>
        <button
          onClick={handleStepForward}
          className="p-1 text-text-secondary hover:text-text-primary transition-colors"
          title="Step Forward"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M2 3l7 5-7 5V3zm8 0l4 5-4 5V3z" />
          </svg>
        </button>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 flex-1">
        <input
          type="range"
          min={0}
          max={scanPath.steps.length}
          value={animation.currentStep}
          onChange={(e) =>
            setAnimation({
              currentStep: parseInt(e.target.value),
              isPlaying: false,
            })
          }
          className="flex-1 accent-accent h-1"
        />
        <span className="text-xs text-text-muted w-20 text-right">
          Step {animation.currentStep}/{scanPath.steps.length}
        </span>
      </div>

      {/* Speed */}
      <div className="flex items-center gap-1">
        {[0.5, 1, 2, 4].map((s) => (
          <button
            key={s}
            onClick={() => handleSpeedChange(s)}
            className={`px-1.5 py-0.5 text-xs rounded ${
              animation.speed === s
                ? 'bg-accent text-white'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            {s}x
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3 text-xs border-l border-border pl-3 ml-2">
        <span className="text-text-muted">
          Nodes: <span className="text-text-primary">{scanPath.totalNodesVisited}</span>
        </span>
        <span className="text-text-muted">
          Rows: <span className="text-text-primary">{scanPath.totalRowsExamined}</span>
        </span>
        <span
          className={`font-medium ${scanPath.type === 'index' ? 'text-index-scan' : 'text-seq-scan'}`}
        >
          {scanPath.type === 'index' ? 'Index Scan' : 'Sequential Scan'}
        </span>
      </div>

      {/* Current step description */}
      {currentStep && (
        <div className="text-xs text-text-secondary max-w-xs truncate border-l border-border pl-3 ml-2">
          {currentStep.description}
        </div>
      )}
    </div>
  )
}
