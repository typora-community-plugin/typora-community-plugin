/** Error raised when a promise does not settle within its time budget. */
export class TimeoutError extends Error {
  constructor(message: string) {
    super(message)
    // The ES5 build returns a plain `Error` from `super()`. Restore the
    // prototype so `instanceof TimeoutError` works in the released bundle.
    Object.setPrototypeOf(this, new.target.prototype)
    this.name = 'TimeoutError'
  }
}

/**
 * Rejects with a {@link TimeoutError} if `promise` does not settle in `ms`.
 *
 * The promise itself keeps running: only the caller stops waiting. That is what
 * makes it safe around operations that cannot be cancelled, such as a download
 * or an approval dialog — the busy state is released without pretending the
 * underlying work was aborted.
 */
export function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new TimeoutError(message)), ms)

    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      }
    )
  })
}
