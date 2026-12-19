import path from "src/path"
import { constant } from "src/utils"
import { _options } from "typora"


export const coreVersion = constant(process.env.CORE_VERSION!)

/** Directory part of a `file://` module URL, keeping the POSIX root slash. */
function importDir(url: string) {
  const dir = url.slice(8, -7)
  return dir.startsWith('/') || /^[a-zA-Z]:/.test(dir) ? dir : `/${dir}`
}

export const globalRootDir = constant(
  process.env.IS_PROD
    ? path.join(_options.userDataPath, 'plugins')
    : importDir(import.meta.url)
)

export const coreDir = constant(
  process.env.IS_PROD
    ? path.join(globalRootDir(), coreVersion())
    : process.env.IS_DEV
      ? importDir(import.meta.url)
      : ''
)

export const globalConfigDir = constant(
  path.join(globalRootDir(), 'settings')
)

export const platform = constant(
  ((globalThis?.process?.platform) ?? 'darwin') as 'win32' | 'linux' | 'darwin'
)

export const isDebug = constant(
  process.env.IS_PROD
    // @ts-expect-error
    ? globalThis[Symbol.for(`${process.env.CORE_NS}:env`)].debug
    : process.env.IS_DEV
)
