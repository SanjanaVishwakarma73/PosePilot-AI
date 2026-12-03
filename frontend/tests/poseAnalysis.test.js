import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getReferencePoseFeature } from '../src/data/referencePoseFeatures.js'
import {
  createCorrectiveFeedbackDebouncer,
  generateCorrectiveFeedback,
} from '../src/utils/correctiveFeedback.js'
import {
  createPoseStabilityTracker,
  extractPoseFeatures,
} from '../src/utils/poseFeatureExtraction.js'
import { POSE_INDEX, TOTAL_POSE_LANDMARKS } from '../src/utils/poseGeometry.js'
import {
  mirrorNormalizedLandmarks,
  normalizePoseLandmarks,
} from '../src/utils/poseNormalization.js'
import {
  computePoseScore,
  createScoreSmoother,
  getScoreLabel,
  normalizeScoringWeights,
} from '../src/utils/poseScoring.js'
import { comparePoseToReference } from '../src/utils/poseSimilarity.js'

/**
 * Projects an authored normalized reference pose fixture (mid-hip origin, torso scale)
 * into synthetic image-plane landmarks for automated unit testing.
 */
function projectFixtureToImage(
  refSpec,
  {
    centerX = 0.5,
    hipY = 0.55,
    scaleY = 0.18,
    aspectRatio = 1,
    mirror = false,
  } = {},
) {
  const norm = mirror
    ? mirrorNormalizedLandmarks(refSpec.targetNormalizedLandmarks)
    : refSpec.targetNormalizedLandmarks

  return Array.from({ length: TOTAL_POSE_LANDMARKS }, (_, idx) => {
    const pt = norm[idx]
    if (!pt) {
      // Fill non-key landmarks near hip center with high visibility so all 33 slots exist.
      return { x: centerX, y: hipY, z: 0, visibility: 0.9, presence: 0.9 }
    }
    return {
      x: centerX + (pt.x * scaleY) / aspectRatio,
      y: hipY + pt.y * scaleY,
      z: 0,
      visibility: 0.96,
      presence: 0.96,
    }
  })
}

describe('Phase 3 landmark normalization', () => {
  it('normalizes with mid-hip origin, torso scale, and aspect ratio correction', () => {
    const spec = getReferencePoseFeature('pro-executive-stance')
    const landmarks = projectFixtureToImage(spec, {
      centerX: 0.48,
      hipY: 0.56,
      scaleY: 0.2,
      aspectRatio: 16 / 9,
    })

    const normalized = normalizePoseLandmarks(landmarks, { aspectRatio: 16 / 9 })
    assert.ok(normalized)
    assert.equal(normalized.originSource, 'mid_hip')
    assert.equal(normalized.scaleSource, 'torso_length')

    const lHip = normalized.landmarks[POSE_INDEX.LEFT_HIP]
    const rHip = normalized.landmarks[POSE_INDEX.RIGHT_HIP]
    assert.ok(Math.abs((lHip.x + rHip.x) / 2) < 1e-6)
    assert.ok(Math.abs((lHip.y + rHip.y) / 2) < 1e-6)
  })

  it('maintains translation and scale invariance across supported image placements', () => {
    const spec = getReferencePoseFeature('casual-relaxed-lean')
    const smallCentered = projectFixtureToImage(spec, {
      centerX: 0.5,
      hipY: 0.55,
      scaleY: 0.15,
      aspectRatio: 16 / 9,
    })
    const largeShifted = projectFixtureToImage(spec, {
      centerX: 0.35,
      hipY: 0.48,
      scaleY: 0.26,
      aspectRatio: 16 / 9,
    })

    const f1 = extractPoseFeatures(smallCentered, { aspectRatio: 16 / 9 })
    const f2 = extractPoseFeatures(largeShifted, { aspectRatio: 16 / 9 })

    const s1 = f1.normalized.landmarks[POSE_INDEX.LEFT_SHOULDER]
    const s2 = f2.normalized.landmarks[POSE_INDEX.LEFT_SHOULDER]
    assert.ok(Math.abs(s1.x - s2.x) < 1e-3)
    assert.ok(Math.abs(s1.y - s2.y) < 1e-3)
  })
})

describe('Phase 3 reference pose matching and scoring', () => {
  it('scores an identical synthetic pose in the Excellent match range', () => {
    const spec = getReferencePoseFeature('casual-relaxed-lean')
    const landmarks = projectFixtureToImage(spec, { aspectRatio: 16 / 9 })
    const features = extractPoseFeatures(landmarks, { aspectRatio: 16 / 9 })

    const comparison = comparePoseToReference(features, spec)
    assert.equal(comparison.status, 'ready')
    assert.ok(comparison.combinedJointScore >= 90)

    const score = computePoseScore(features, comparison, spec, { mirrored: true })
    assert.equal(score.status, 'ready')
    assert.ok(score.overallScore >= 90)
    assert.equal(score.label, 'Excellent match')
  })

  it('distinguishes a clearly different pose with a lower match score', () => {
    const targetSpec = getReferencePoseFeature('sitting-angled-steps')
    const standingSpec = getReferencePoseFeature('travel-horizon-gaze')
    const differentLandmarks = projectFixtureToImage(standingSpec, {
      aspectRatio: 16 / 9,
    })
    const features = extractPoseFeatures(differentLandmarks, {
      aspectRatio: 16 / 9,
    })

    const comparison = comparePoseToReference(features, targetSpec)
    const score = computePoseScore(features, comparison, targetSpec, {
      mirrored: true,
    })

    assert.equal(score.status, 'ready')
    assert.ok(
      score.overallScore < 75,
      `Expected different pose score < 75, got ${score.overallScore}`,
    )
  })

  it('matches mirrored poses accurately when allowMirroredMatch is enabled', () => {
    const spec = getReferencePoseFeature('portrait-hand-frame')
    const mirroredUserLandmarks = projectFixtureToImage(spec, {
      aspectRatio: 16 / 9,
      mirror: true,
    })
    const features = extractPoseFeatures(mirroredUserLandmarks, {
      aspectRatio: 16 / 9,
    })

    const comparison = comparePoseToReference(features, spec)
    assert.equal(comparison.status, 'ready')
    assert.equal(comparison.mirroredMatch, true)
    assert.ok(comparison.combinedJointScore >= 90)
  })

  it('reports insufficient visibility when required full-body landmarks are missing', () => {
    const fullBodySpec = getReferencePoseFeature('street-walking-stride')
    const landmarks = projectFixtureToImage(fullBodySpec, { aspectRatio: 16 / 9 })

    // Hide ankles and feet to simulate cropped upper-body view.
    for (const idx of [
      POSE_INDEX.LEFT_ANKLE,
      POSE_INDEX.RIGHT_ANKLE,
      POSE_INDEX.LEFT_HEEL,
      POSE_INDEX.RIGHT_HEEL,
      POSE_INDEX.LEFT_FOOT_INDEX,
      POSE_INDEX.RIGHT_FOOT_INDEX,
    ]) {
      landmarks[idx].visibility = 0.1
    }

    const features = extractPoseFeatures(landmarks, { aspectRatio: 16 / 9 })
    const comparison = comparePoseToReference(features, fullBodySpec)
    assert.equal(comparison.status, 'insufficient_visibility')
    assert.ok(comparison.missingRegions.includes('feet'))

    const score = computePoseScore(features, comparison, fullBodySpec)
    assert.equal(score.status, 'insufficient_visibility')
    assert.equal(score.overallScore, null)
  })

  it('normalizes custom weights, enforces 0..100 score bounds, and handles no reference pose', () => {
    const weights = normalizeScoringWeights({
      jointAngle: 8,
      bodyAlignment: 6,
      framing: 4,
      stability: 2,
    })
    const total =
      weights.jointAngle +
      weights.bodyAlignment +
      weights.framing +
      weights.stability
    assert.ok(Math.abs(total - 1) < 1e-9)

    assert.equal(getScoreLabel(95), 'Excellent match')
    assert.equal(getScoreLabel(80), 'Good match')
    assert.equal(getScoreLabel(60), 'Moderate match')
    assert.equal(getScoreLabel(30), 'Needs adjustment')

    const spec = getReferencePoseFeature('casual-relaxed-lean')
    const landmarks = projectFixtureToImage(spec, { aspectRatio: 16 / 9 })
    const features = extractPoseFeatures(landmarks, { aspectRatio: 16 / 9 })
    const noRefScore = computePoseScore(features, null, null)
    assert.equal(noRefScore.status, 'no_reference')
    assert.equal(noRefScore.overallScore, null)
  })
})

describe('Phase 3 corrective feedback, stability, and analysis latency', () => {
  it('generates directional joint corrections and prioritizes up to 3 cues', () => {
    const spec = getReferencePoseFeature('pro-executive-stance')
    const landmarks = projectFixtureToImage(spec, { aspectRatio: 16 / 9 })

    // Straighten left elbow far past target (112° -> ~180°) and shift subject off-center.
    landmarks[POSE_INDEX.LEFT_WRIST] = {
      x: landmarks[POSE_INDEX.LEFT_ELBOW].x,
      y: landmarks[POSE_INDEX.LEFT_ELBOW].y + 0.12,
      z: 0,
      visibility: 0.96,
      presence: 0.96,
    }
    for (const lm of landmarks) {
      lm.x -= 0.3
    }

    const features = extractPoseFeatures(landmarks, { aspectRatio: 16 / 9 })
    const comparison = comparePoseToReference(features, spec)
    const score = computePoseScore(features, comparison, spec, { mirrored: true })
    const result = generateCorrectiveFeedback(features, comparison, score, spec, {
      mirrored: true,
      maxInstructions: 3,
    })

    assert.ok(result.instructions.length >= 1 && result.instructions.length <= 3)
    const messages = result.instructions.map((i) => i.message).join(' ')
    assert.match(messages, /elbow|center/i)
  })

  it('smooths scores, tracks pose stability, and debounces feedback', () => {
    const smoother = createScoreSmoother({ alpha: 0.5 })
    const base = {
      status: 'ready',
      overallScore: 80,
      label: 'Good match',
      components: { jointAngle: 80, bodyAlignment: 80, framing: 80, stability: 80 },
    }
    const r1 = smoother.smooth(base)
    assert.equal(r1.overallScore, 80)

    const r2 = smoother.smooth({
      ...base,
      overallScore: 60,
      components: { jointAngle: 60, bodyAlignment: 60, framing: 60, stability: 60 },
    })
    assert.equal(r2.overallScore, 70)

    const tracker = createPoseStabilityTracker({ windowSize: 4 })
    const spec = getReferencePoseFeature('pro-executive-stance')
    const lm = projectFixtureToImage(spec)
    const norm = normalizePoseLandmarks(lm).landmarks
    const s1 = tracker.update(norm)
    const s2 = tracker.update(norm)
    assert.ok(s1.score >= 80 && s2.score >= 95)

    const debouncer = createCorrectiveFeedbackDebouncer({ minHoldMs: 500 })
    const fbA = {
      instructions: [{ id: 'a', tone: 'info', message: 'A' }],
      directionalCues: [],
    }
    const first = debouncer.update(fbA, 100)
    assert.equal(first.instructions[0].id, 'standby')
    const settled = debouncer.update(fbA, 650)
    assert.equal(settled.instructions[0].id, 'a')
  })

  it('completes full pose analysis pipeline rapidly on CPU (< 5 ms per frame)', () => {
    const spec = getReferencePoseFeature('fashion-contrapposto')
    const landmarks = projectFixtureToImage(spec, { aspectRatio: 16 / 9 })

    const iterations = 50
    const t0 = performance.now()
    for (let i = 0; i < iterations; i += 1) {
      const features = extractPoseFeatures(landmarks, { aspectRatio: 16 / 9 })
      const comparison = comparePoseToReference(features, spec)
      const score = computePoseScore(features, comparison, spec, { mirrored: true })
      generateCorrectiveFeedback(features, comparison, score, spec, {
        mirrored: true,
      })
    }
    const avgMs = (performance.now() - t0) / iterations
    assert.ok(avgMs < 5, `Expected < 5ms per analysis frame, got ${avgMs}ms`)
  })
})
