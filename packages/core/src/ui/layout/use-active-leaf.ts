import { useEventBus } from "src/common/eventbus"
import { useService } from "src/common/service"
import { memorize } from "src/utils"
import type { WorkspaceLeaf } from "./workspace-leaf"

/**
 * @example const [getActiveLeaf, setActiveLeaf] = useActiveLeaf()
 */
const useActiveLeaf = memorize(() => {
  let _activeLeaf: WorkspaceLeaf | null

  function getActiveLeaf(rootSplit = useService('workspace-root')): WorkspaceLeaf | null {
    if (_activeLeaf?.type !== 'leaf' || !_activeLeaf.parent) {
      setActiveLeaf(rootSplit.findLeaf(() => true))
    }
    return _activeLeaf
  }

  function setActiveLeaf(
    leaf: WorkspaceLeaf | null,
    rootSplit = useEventBus('workspace-root'),
    workspace = useEventBus('workspace'),
  ) {
    if (_activeLeaf === leaf) return

    _activeLeaf && rootSplit.emit('leaf:will-deactive', _activeLeaf)
    _activeLeaf?.parent?.containerEl.classList.remove('mod-active')

    _activeLeaf = leaf

    leaf?.parent?.containerEl.classList.add('mod-active')
    leaf && rootSplit.emit('leaf:active', leaf)
    leaf && workspace.emit('active-leaf:change', leaf)
  }

  return [getActiveLeaf, setActiveLeaf] as const
})

export { useActiveLeaf }
