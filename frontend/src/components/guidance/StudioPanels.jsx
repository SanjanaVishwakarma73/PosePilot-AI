import { Compass, Layers, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PoseIllustration } from '../common/PoseIllustration'
import { BodyGeometryPanel } from '../studio/BodyGeometryPanel'
import { DetectionStatus } from '../studio/DetectionStatus'
import { LivePoseFeedback } from '../studio/LivePoseFeedback'
import { PoseComparison } from '../studio/PoseComparison'
import { PoseScorePanel } from '../studio/PoseScorePanel'

export function StudioPanels({
  selectedPose,
  gridMode,
  skeletonOverlay,
  cameraStatus,
  videoInfo,
  poseDetection,
  poseAnalysis,
  poseIntervalMs,
  onChangePoseIntervalMs,
  onClearPose,
}) {
  const isPoseLive =
    cameraStatus === 'active' &&
    poseDetection.modelStatus === 'ready' &&
    poseDetection.personDetected

  return (
    <aside className="space-y-4">
      <DetectionStatus
        cameraStatus={cameraStatus}
        videoInfo={videoInfo}
        skeletonOverlay={skeletonOverlay}
        poseDetection={poseDetection}
        poseIntervalMs={poseIntervalMs}
        onChangePoseIntervalMs={onChangePoseIntervalMs}
      />

      <PoseScorePanel
        selectedPose={selectedPose}
        poseAnalysis={poseAnalysis}
        poseDetection={poseDetection}
      />

      <LivePoseFeedback feedback={poseDetection.feedback} />

      <PoseComparison
        selectedPose={selectedPose}
        comparison={poseAnalysis.comparison}
        scoreResult={poseAnalysis.scoreResult}
      />

      <BodyGeometryPanel geometry={poseDetection.geometry} isLive={isPoseLive} />

      {/* Reference Pose Panel (Target Illustration) */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Layers className="h-4 w-4 text-violet-400" />
            <span>Reference Pose</span>
          </div>
          <Link
            to="/explore"
            className="text-xs font-medium text-sky-400 transition hover:text-sky-300"
          >
            {selectedPose ? 'Change' : 'Browse Poses'}
          </Link>
        </div>
        <p className="mt-1 text-[11px] text-zinc-500">
          Static reference guide (separate from live skeleton tracking).
        </p>

        {selectedPose ? (
          <div className="mt-3 space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-3">
              <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg bg-zinc-950 p-1">
                <PoseIllustration
                  variant={selectedPose.illustration}
                  className="h-full w-auto"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {selectedPose.title}
                </p>
                <p className="mt-0.5 text-xs text-violet-300">
                  {selectedPose.category} · {selectedPose.difficulty}
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  Framing: {selectedPose.framing}
                </p>
              </div>
            </div>

            <ul className="space-y-1.5 text-xs text-zinc-300">
              {selectedPose.instructions.slice(0, 2).map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={onClearPose}
              className="w-full rounded-lg border border-white/10 bg-white/5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
            >
              Clear Reference Pose
            </button>
          </div>
        ) : (
          <div className="mt-3 rounded-xl border border-dashed border-white/10 bg-black/25 p-4 text-center">
            <p className="text-xs text-zinc-400">
              No reference pose selected. Pick a target pose from the library to
              preview its posture guide and framing tips.
            </p>
            <Link
              to="/explore"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-violet-600/25 px-3 py-1.5 text-xs font-medium text-violet-200 ring-1 ring-violet-400/35 transition hover:bg-violet-600/35"
            >
              Explore Pose Library
            </Link>
          </div>
        )}
      </div>

      {/* Camera Positioning Guidance Panel */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Compass className="h-4 w-4 text-sky-400" />
            <span>Camera Positioning Guidance</span>
          </div>
          <span className="rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
            Framing
          </span>
        </div>

        <div className="mt-3 space-y-2 text-xs text-zinc-400">
          <div className="rounded-lg border border-white/5 bg-black/25 px-3 py-2">
            Grid Overlay:{' '}
            <span className="font-medium text-zinc-200 capitalize">{gridMode}</span>
          </div>
          {selectedPose ? (
            <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3 text-zinc-300">
              <p className="font-medium text-sky-200">
                Suggested Angle: {selectedPose.cameraAngle}
              </p>
              <p className="mt-1 text-zinc-400">{selectedPose.cameraTips[0]}</p>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-white/10 bg-black/25 p-3">
              Select a reference pose for camera height & angle tips, or follow
              live centering and framing cues above.
            </p>
          )}
        </div>
      </div>
    </aside>
  )
}
