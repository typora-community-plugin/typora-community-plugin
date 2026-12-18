import { assert } from 'src/utils/function/assert'

describe('assert function', () => {

  it('does not throw when the condition is truthy', () => {
    expect(() => assert(true, 'failed')).not.toThrow()
    expect(() => assert('value', 'failed')).not.toThrow()
    expect(() => assert({}, 'failed')).not.toThrow()
  })

  it('throws an Error with the message when the condition is falsy', () => {
    expect(() => assert(false, 'invalid info')).toThrowError(new Error('invalid info'))
    expect(() => assert(undefined, 'missing value')).toThrowError('missing value')
    expect(() => assert('', 'empty value')).toThrowError('empty value')
    expect(() => assert(0, 'zero value')).toThrowError('zero value')
    expect(() => assert(null, 'null value')).toThrowError('null value')
  })

  it('narrows the asserted value after a successful check', () => {
    const value: unknown = 'ok'
    assert(typeof value === 'string', 'must be a string')

    // Type-level assertion: `value` is narrowed to string here.
    expect(value.length).toBe(2)
  })
})
