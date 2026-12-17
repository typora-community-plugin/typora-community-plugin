import 'src/setup-test-env'
import { NodeFS } from 'src/io/fs/fs.node'

let invoke: ReturnType<typeof vi.fn>

beforeEach(() => {
  invoke = vi.fn(async () => '')
  ;(globalThis as any).JSBridge = { invoke }
})

afterEach(() => {
  delete (globalThis as any).JSBridge
})

describe('NodeFS', () => {
  test('opens a folder through shell.openItem', async () => {
    const fs = new NodeFS()

    await expect(fs.openFolder('C:\\plugins\\test')).resolves.toBeUndefined()

    expect(invoke).toHaveBeenCalledWith('shell.openItem', 'C:\\plugins\\test')
  })

  test('rejects when shell.openItem fails', async () => {
    invoke.mockRejectedValue(new Error('cannot open'))
    const fs = new NodeFS()

    await expect(fs.openFolder('C:\\plugins\\test')).rejects.toThrow('cannot open')
  })

  test('rejects when shell.openItem resolves an error string', async () => {
    invoke.mockResolvedValue('Failed to open path')
    const fs = new NodeFS()

    await expect(fs.openFolder('C:\\plugins\\test'))
      .rejects.toThrow("Failed to open 'C:\\plugins\\test'.")
  })
})
