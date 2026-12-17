import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isNativeClass } from 'src/utils/es5-shim'
import ts from 'typescript'


const srcDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src')

/**
 * Compile a source file with `target: ES5`, as `rollup.config.js` does, and
 * evaluate it. The other tests run the native classes, which keep the
 * subclass prototype when extending `Error`, but the released `core.js` does not.
 */
function loadAsES5(file: string): Record<string, any> {
  const source = readFileSync(path.join(srcDir, file), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES5, module: ts.ModuleKind.CommonJS },
  })

  const exports: Record<string, any> = {}
  new Function('exports', 'require', outputText)(exports, () => ({}))
  return exports
}


describe('custom errors compiled to ES5', () => {
  test.each([
    ['io/helper/protocol.ts', 'HelperOpError', ['io_error', 'EACCES'], { code: 'io_error', message: 'EACCES' }],
    ['io/helper/protocol.ts', 'HelperUnavailableError', [], { message: 'Helper is unavailable.' }],
    ['io/shell.ts', 'CommandCancelledError', [], { cancelled: true, message: 'Command cancelled.' }],
    ['utils/function/timeout.ts', 'TimeoutError', ['update timed out'], { message: 'update timed out' }],
  ])('%s: %s keeps its prototype', (file, name, args, props) => {
    const ErrorClass = loadAsES5(file)[name]
    const error = new ErrorClass(...args)

    expect(isNativeClass(ErrorClass)).toBe(false)
    expect(error instanceof ErrorClass).toBe(true)
    expect(error instanceof Error).toBe(true)
    expect(error.name).toBe(name)
    expect(error).toMatchObject(props)
  })
})
