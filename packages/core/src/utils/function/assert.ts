/** Throw an Error with `message` when `condition` is falsy, narrowing its type. */
export function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
