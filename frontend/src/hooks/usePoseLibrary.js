import { createContext, useContext } from 'react'

export const PoseLibraryContext = createContext(null)

export function usePoseLibrary() {
  const ctx = useContext(PoseLibraryContext)
  if (!ctx) {
    throw new Error('usePoseLibrary must be used within PoseLibraryProvider')
  }
  return ctx
}
