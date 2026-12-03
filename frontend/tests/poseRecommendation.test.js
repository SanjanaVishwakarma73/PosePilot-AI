import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { POSES_DATA } from '../src/data/posesData.js'
import {
  getReferencePoseFeature,
  REFERENCE_POSE_FEATURES,
} from '../src/data/referencePoseFeatures.js'
import { generatePoseRecommendations } from '../src/services/poseRecommendationEngine.js'
import {
  computeReferenceToReferenceSimilarity,
  inferCameraContext,
} from '../src/utils/poseCompatibility.js'
import { extractPoseFeatures } from '../src/utils/poseFeatureExtraction.js'
import { POSE_INDEX, TOTAL_POSE_LANDMARKS } from '../src/utils/poseGeometry.js'
import { computePoseScore } from '../src/utils/poseScoring.js'
import { comparePoseToReference } from '../src/utils/poseSimilarity.js'
import {
  DEFAULT_RECOMMENDATION_WEIGHTS,
  normalizeActiveWeights,
  rankPoseRecommendations,
} from '../src/utils/recommendationRanking.js'

function projectPoseFixture(refSpec, { hideLowerBody = false } = {}) {
  const norm = refSpec.targetNormalizedLandmarks
  return Array.from({ length: TOTAL_POSE_LANDMARKS }, (_, idx) => {
    const isLower =
      idx >= POSE_INDEX.LEFT_KNEE && idx <= POSE_INDEX.RIGHT_FOOT_INDEX
    if (hideLowerBody && isLower) {
      return { x: 0.5, y: 1.05, z: 0, visibility: 0.05, presence: 0.05 }
    }
    const pt = norm[idx]
    if (!pt) {
      return { x: 0.5, y: 0.55, z: 0, visibility: 0.9, presence: 0.9 }
    }
    return {
      x: 0.5 + (pt.x * 0.18) / (16 / 9),
      y: 0.55 + pt.y * 0.18,
      z: 0,
      visibility: 0.96,
      presence: 0.96,
    }
  })
}

describe('Phase 4 expanded reference pose library', () => {
  it('provides at least 30 poses with matching authored geometry specs', () => {
    assert.ok(POSES_DATA.length >= 30, `Expected >= 30 poses, got ${POSES_DATA.length}`)
    for (const pose of POSES_DATA) {
      const spec = getReferencePoseFeature(pose.id)
      assert.ok(spec, `Missing reference spec for ${pose.id}`)
      assert.equal(spec.source, 'authored_target_geometry')
    }
  })
})

describe('Phase 4 compatibility, similarity, and weight normalization', () => {
  it('computes content-based cosine/Euclidean similarity between reference poses', () => {
    const execSpec = getReferencePoseFeature('pro-executive-stance')
    const sittingSpec = getReferencePoseFeature('sitting-angled-steps')

    const selfSim = computeReferenceToReferenceSimilarity(execSpec, execSpec)
    const crossSim = computeReferenceToReferenceSimilarity(execSpec, sittingSpec)

    assert.equal(selfSim, 100)
    assert.ok(crossSim < selfSim)
  })

  it('renormalizes active weights when components are null and enforces top-K ordering', () => {
    const weights = normalizeActiveWeights(
      {
        currentPose: null,
        style: 90,
        framing: 80,
        difficulty: null,
        history: null,
      },
      DEFAULT_RECOMMENDATION_WEIGHTS,
    )

    assert.equal(weights.currentPose, undefined)
    assert.ok(Math.abs(weights.style + weights.framing - 1) < 1e-9)

    const ranked = rankPoseRecommendations(
      [
        {
          pose: POSES_DATA[0],
          refSpec: null,
          componentScores: { currentPose: null, style: 60, framing: 70, difficulty: null, history: null },
        },
        {
          pose: POSES_DATA[1],
          refSpec: null,
          componentScores: { currentPose: null, style: 95, framing: 90, difficulty: null, history: null },
        },
      ],
      { topK: 5 },
    )

    assert.equal(ranked.length, 2)
    assert.ok(ranked[0].recommendationScore >= ranked[1].recommendationScore)
  })
})

describe('Phase 4 recommendation engine behaviors', () => {
  it('returns top 5 recommendations matching explicit preferences when camera is offline', () => {
    const result = generatePoseRecommendations({
      poses: POSES_DATA,
      referenceSpecs: REFERENCE_POSE_FEATURES,
      features: null,
      preferences: {
        photographyStyle: 'editorial',
        poseType: 'any',
        framing: 'any',
        difficulty: 'any',
        orientation: 'any',
        respectCameraFraming: true,
      },
      history: { likedPoseIds: [], dislikedPoseIds: [], attemptedPoseIds: [] },
      savedPoseIds: [],
      topK: 5,
    })

    assert.equal(result.recommendations.length, 5)
    assert.equal(result.cameraContext.hasPerson, false)
    assert.ok(
      result.recommendations[0].pose.style === 'editorial' ||
        result.recommendations[0].pose.styleTags.includes('editorial'),
    )
    assert.match(result.recommendations[0].primaryReason, /editorial/i)
  })

  it('adapts to live upper-body framing and excludes unframed full-body poses', () => {
    const upperSpec = getReferencePoseFeature('pro-executive-stance')
    const upperLandmarks = projectPoseFixture(upperSpec, { hideLowerBody: true })
    const features = extractPoseFeatures(upperLandmarks, { aspectRatio: 16 / 9 })

    const ctx = inferCameraContext(features, { width: 1280, height: 720 })
    assert.equal(ctx.upperBodyVisible, true)
    assert.equal(ctx.fullBodyVisible, false)

    const result = generatePoseRecommendations({
      poses: POSES_DATA,
      referenceSpecs: REFERENCE_POSE_FEATURES,
      features,
      videoInfo: { width: 1280, height: 720 },
      preferences: {
        photographyStyle: 'any',
        poseType: 'any',
        framing: 'any',
        difficulty: 'any',
        orientation: 'any',
        respectCameraFraming: true,
      },
      history: {},
      savedPoseIds: [],
      topK: 5,
    })

    assert.equal(result.recommendations.length, 5)
    for (const rec of result.recommendations) {
      assert.notEqual(rec.pose.framingType, 'full-body')
    }
  })

  it('personalizes rankings from saved and liked poses and handles dislikes', () => {
    const result = generatePoseRecommendations({
      poses: POSES_DATA,
      referenceSpecs: REFERENCE_POSE_FEATURES,
      features: null,
      preferences: {
        photographyStyle: 'any',
        poseType: 'any',
        framing: 'any',
        difficulty: 'any',
        orientation: 'any',
      },
      history: {
        likedPoseIds: ['fashion-contrapposto'],
        dislikedPoseIds: ['casual-relaxed-lean'],
        attemptedPoseIds: [],
      },
      savedPoseIds: ['fashion-blazer-drape', 'fashion-power-triangle'],
      topK: 5,
    })

    assert.equal(result.recommendations.length, 5)
    const topCategories = result.recommendations.map((r) => r.pose.category)
    assert.ok(topCategories.includes('Fashion'))
    assert.ok(
      !result.recommendations.some((r) => r.pose.id === 'casual-relaxed-lean'),
    )
  })

  it('handles empty pose catalog and integrates cleanly with Phase 3 scoring', () => {
    const emptyRes = generatePoseRecommendations({
      poses: [],
      referenceSpecs: {},
      topK: 5,
    })
    assert.deepEqual(emptyRes.recommendations, [])
    assert.deepEqual(emptyRes.alternatives, [])

    const targetSpec = getReferencePoseFeature('portrait-chin-tilt')
    const landmarks = projectPoseFixture(targetSpec)
    const features = extractPoseFeatures(landmarks, { aspectRatio: 16 / 9 })

    const recRes = generatePoseRecommendations({
      poses: POSES_DATA,
      referenceSpecs: REFERENCE_POSE_FEATURES,
      features,
      preferences: { photographyStyle: 'aesthetic', framing: 'close-up' },
      topK: 5,
    })

    assert.ok(recRes.recommendations.length > 0)
    const picked = recRes.recommendations[0]
    const cmp = comparePoseToReference(features, picked.refSpec)
    const score = computePoseScore(features, cmp, picked.refSpec)
    assert.equal(score.status, 'ready')
    assert.ok(score.overallScore >= 75)
    assert.ok(
      recRes.processingTimeMs < 25,
      `Expected fast recommendation ranking, got ${recRes.processingTimeMs}ms`,
    )
  })
})
