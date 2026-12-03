import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createLandmarkSmoother } from '../src/utils/landmarkSmoothing.js'
import {
  createFeedbackStabilizer,
  generatePoseFeedback,
} from '../src/utils/poseFeedback.js'
import {
  analyzePoseGeometry,
  computeAngle2D,
  computeSegmentTiltFromHorizontal,
  POSE_INDEX,
  TOTAL_POSE_LANDMARKS,
} from '../src/utils/poseGeometry.js'

function createUprightSkeleton() {
  const landmarks = Array.from({ length: TOTAL_POSE_LANDMARKS }, () => ({
    x: 0.5,
    y: 0.5,
    z: 0,
    visibility: 0.95,
    presence: 0.95,
  }))

  landmarks[POSE_INDEX.NOSE] = { x: 0.5, y: 0.14, z: 0, visibility: 0.98, presence: 0.98 }
  landmarks[POSE_INDEX.LEFT_EAR] = { x: 0.53, y: 0.14, z: 0, visibility: 0.95, presence: 0.95 }
  landmarks[POSE_INDEX.RIGHT_EAR] = { x: 0.47, y: 0.14, z: 0, visibility: 0.95, presence: 0.95 }

  landmarks[POSE_INDEX.LEFT_SHOULDER] = { x: 0.58, y: 0.28, z: 0, visibility: 0.98, presence: 0.98 }
  landmarks[POSE_INDEX.RIGHT_SHOULDER] = { x: 0.42, y: 0.28, z: 0, visibility: 0.98, presence: 0.98 }

  // 90-degree bent elbows (horizontal forearm from vertical upper arm)
  landmarks[POSE_INDEX.LEFT_ELBOW] = { x: 0.58, y: 0.43, z: 0, visibility: 0.96, presence: 0.96 }
  landmarks[POSE_INDEX.LEFT_WRIST] = { x: 0.68, y: 0.43, z: 0, visibility: 0.94, presence: 0.94 }
  landmarks[POSE_INDEX.RIGHT_ELBOW] = { x: 0.42, y: 0.43, z: 0, visibility: 0.96, presence: 0.96 }
  landmarks[POSE_INDEX.RIGHT_WRIST] = { x: 0.32, y: 0.43, z: 0, visibility: 0.94, presence: 0.94 }

  landmarks[POSE_INDEX.LEFT_HIP] = { x: 0.55, y: 0.54, z: 0, visibility: 0.98, presence: 0.98 }
  landmarks[POSE_INDEX.RIGHT_HIP] = { x: 0.45, y: 0.54, z: 0, visibility: 0.98, presence: 0.98 }

  landmarks[POSE_INDEX.LEFT_KNEE] = { x: 0.55, y: 0.73, z: 0, visibility: 0.95, presence: 0.95 }
  landmarks[POSE_INDEX.RIGHT_KNEE] = { x: 0.45, y: 0.73, z: 0, visibility: 0.95, presence: 0.95 }

  landmarks[POSE_INDEX.LEFT_ANKLE] = { x: 0.55, y: 0.9, z: 0, visibility: 0.92, presence: 0.92 }
  landmarks[POSE_INDEX.RIGHT_ANKLE] = { x: 0.45, y: 0.9, z: 0, visibility: 0.92, presence: 0.92 }
  landmarks[POSE_INDEX.LEFT_FOOT_INDEX] = { x: 0.56, y: 0.93, z: 0, visibility: 0.9, presence: 0.9 }
  landmarks[POSE_INDEX.RIGHT_FOOT_INDEX] = { x: 0.44, y: 0.93, z: 0, visibility: 0.9, presence: 0.9 }

  return landmarks
}

describe('poseGeometry vector calculations', () => {
  it('computes accurate 2D joint angles for 90, 180, and 45 degrees', () => {
    assert.equal(
      computeAngle2D({ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 0 }),
      90,
    )
    assert.equal(
      computeAngle2D({ x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }),
      180,
    )
    assert.equal(
      computeAngle2D({ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 1 }),
      45,
    )
  })

  it('safely returns null for degenerate or invalid coordinates', () => {
    assert.equal(
      computeAngle2D({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }),
      null,
    )
    assert.equal(
      computeAngle2D({ x: Number.NaN, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }),
      null,
    )
    assert.equal(computeAngle2D(null, { x: 0, y: 0 }, { x: 1, y: 0 }), null)
  })

  it('computes segment horizontal tilt symmetrically', () => {
    assert.equal(
      computeSegmentTiltFromHorizontal({ x: 0.2, y: 0.5 }, { x: 0.8, y: 0.5 }),
      0,
    )
    assert.equal(
      computeSegmentTiltFromHorizontal({ x: 0, y: 0 }, { x: 1, y: 1 }),
      45,
    )
    assert.equal(
      computeSegmentTiltFromHorizontal({ x: 1, y: 1 }, { x: 0, y: 0 }),
      45,
    )
  })
})

describe('analyzePoseGeometry', () => {
  it('returns null when landmarks are missing or incomplete', () => {
    assert.equal(analyzePoseGeometry(null), null)
    assert.equal(analyzePoseGeometry([]), null)
  })

  it('extracts joint angles, alignment, and full-body visibility cleanly', () => {
    const skeleton = createUprightSkeleton()
    const geometry = analyzePoseGeometry(skeleton)

    assert.ok(geometry)
    assert.equal(geometry.visibleCount, 33)
    assert.equal(geometry.angles.leftElbow, 90)
    assert.equal(geometry.angles.rightElbow, 90)
    assert.equal(geometry.angles.leftKnee, 180)
    assert.equal(geometry.angles.rightKnee, 180)
    assert.equal(geometry.alignment.shoulderTiltDegrees, 0)
    assert.equal(geometry.alignment.hipTiltDegrees, 0)
    assert.equal(geometry.alignment.torsoInclinationDegrees, 0)
    assert.equal(geometry.symmetryScore, 100)
    assert.equal(geometry.framing.fullBodyVisible, true)
    assert.equal(geometry.framing.feetOutsideFrame, false)
  })

  it('omits low-visibility joints and detects clipped feet', () => {
    const skeleton = createUprightSkeleton()
    skeleton[POSE_INDEX.LEFT_WRIST].visibility = 0.2
    skeleton[POSE_INDEX.LEFT_ANKLE].visibility = 0.1
    skeleton[POSE_INDEX.RIGHT_ANKLE].visibility = 0.1
    skeleton[POSE_INDEX.LEFT_FOOT_INDEX].visibility = 0.1
    skeleton[POSE_INDEX.RIGHT_FOOT_INDEX].visibility = 0.1
    skeleton[POSE_INDEX.LEFT_HEEL].visibility = 0.1
    skeleton[POSE_INDEX.RIGHT_HEEL].visibility = 0.1

    const geometry = analyzePoseGeometry(skeleton)

    assert.ok(geometry)
    assert.equal(geometry.angles.leftElbow, null)
    assert.equal(geometry.angles.leftKnee, null)
    assert.equal(geometry.angles.rightElbow, 90)
    assert.equal(geometry.framing.fullBodyVisible, false)
    assert.equal(geometry.framing.feetOutsideFrame, true)
  })
})

describe('landmarkSmoothing and poseFeedback', () => {
  it('applies exponential moving average and resets cleanly', () => {
    const smoother = createLandmarkSmoother({ alpha: 0.5 })
    const frame1 = [{ x: 0.2, y: 0.4, z: 0, visibility: 0.9 }]
    const frame2 = [{ x: 0.6, y: 0.8, z: 0, visibility: 0.9 }]

    const out1 = smoother.smooth(frame1)
    assert.equal(out1[0].x, 0.2)

    const out2 = smoother.smooth(frame2)
    assert.equal(Math.round(out2[0].x * 100) / 100, 0.4)
    assert.equal(Math.round(out2[0].y * 100) / 100, 0.6)

    smoother.reset()
    const out3 = smoother.smooth(frame2)
    assert.equal(out3[0].x, 0.6)
  })

  it('generates accurate feedback and stabilizes transient changes', () => {
    const noPerson = generatePoseFeedback(null)
    assert.equal(noPerson[0].id, 'no-person')

    const skeleton = createUprightSkeleton()
    const geometry = analyzePoseGeometry(skeleton)
    const feedback = generatePoseFeedback(geometry, { mirrored: true })
    const ids = feedback.map((f) => f.id)

    assert.ok(ids.includes('centered'))
    assert.ok(ids.includes('full-body'))

    const stabilizer = createFeedbackStabilizer({ minHoldMs: 500 })
    const first = stabilizer.update(noPerson, 1000)
    assert.equal(first[0].id, 'standby')

    const held = stabilizer.update(noPerson, 1600)
    assert.equal(held[0].id, 'no-person')
  })
})
