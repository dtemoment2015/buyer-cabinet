import { ref, watch, type Ref } from 'vue'
import { isStateId, type StateId } from '../domain/flow'

const PARAM = 'state'

// Этап держим в адресе, чтобы можно было скинуть ссылку на нужный экран
export function useStateInUrl(fallback: StateId): Ref<StateId> {
  const fromUrl = new URLSearchParams(location.search).get(PARAM)
  const state = ref<StateId>(isStateId(fromUrl) ? fromUrl : fallback)

  watch(state, (value) => {
    const url = new URL(location.href)
    url.searchParams.set(PARAM, value)
    history.replaceState(null, '', url)
  })

  return state
}
