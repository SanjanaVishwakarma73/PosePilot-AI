import { FilesetResolver } from '@mediapipe/tasks-vision'

const LOCAL_WASM_PATH = '/mediapipe/wasm'
const CDN_WASM_PATH =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'

let cachedWasmFilesetPromise = null

export async function getVisionWasmFileset() {
  if (!cachedWasmFilesetPromise) {
    cachedWasmFilesetPromise = FilesetResolver.forVisionTasks(
      LOCAL_WASM_PATH,
    ).catch(() => FilesetResolver.forVisionTasks(CDN_WASM_PATH))
  }

  try {
    return await cachedWasmFilesetPromise
  } catch (err) {
    cachedWasmFilesetPromise = null
    throw err
  }
}

export async function createTaskWithDelegateFallback(
  createTask,
  errorFallbackMessage,
) {
  const vision = await getVisionWasmFileset()

  for (const delegate of ['GPU', 'CPU']) {
    try {
      const instance = await createTask(vision, delegate)
      return { instance, delegate }
    } catch (err) {
      if (delegate === 'CPU') {
        throw new Error(err?.message || errorFallbackMessage)
      }
    }
  }

  throw new Error(errorFallbackMessage)
}
