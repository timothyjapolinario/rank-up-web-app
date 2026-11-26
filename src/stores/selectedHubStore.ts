import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SelectedHubState {
  hubId: string
  setHubId: (hubId: string) => void
  reconcileHubId: (hubIds: string[]) => void
}

const useStore = create<SelectedHubState>()(
  persist(
    (set) => ({
      hubId: '',
      setHubId: (hubId) => set({ hubId }),
      reconcileHubId: (hubIds) => set(({ hubId }) => ({
        hubId: hubIds.includes(hubId) ? hubId : hubIds[0] ?? '',
      })),
    }),
    {
      name: 'selected-queue-hub',
      skipHydration: true,
    },
  ),
)

export function useSelectedHubStore<T>(selector: (state: SelectedHubState) => T) {
  return useStore(selector)
}

let hydration: Promise<void> | undefined

export function hydrateSelectedHubStore() {
  hydration ??= Promise.resolve(useStore.persist.rehydrate())
  return hydration
}
