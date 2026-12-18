import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { api } from '@/lib/api'

function response(status: number, body: unknown): Response {
  return {
    status,
    ok: status >= 200 && status < 300,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
    headers: { get: () => null },
  } as Response
}

describe('API authentication handling', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('preserves login errors and does not attempt a refresh', async () => {
    const fetchMock = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(response(401, { error: 'Invalid credentials' }))

    await expect(
      api.post('/auth/login/', { email: 'person@example.com', password: 'wrong' }),
    ).rejects.toThrow('Invalid credentials')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('refreshes an expired access token once and retries the request', async () => {
    const fetchMock = jest
      .spyOn(global, 'fetch')
      .mockResolvedValueOnce(response(401, { message: 'Invalid or expired token' }))
      .mockResolvedValueOnce(response(200, { data: { success: true } }))
      .mockResolvedValueOnce(response(200, { data: { email: 'person@example.com' } }))

    await expect(api.get('/auth/me/')).resolves.toEqual({
      email: 'person@example.com',
    })
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('/auth/refresh/'),
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    )
  })

  it('reports the actual response body for non-JSON HTTP errors', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(response(329, 'Gateway returned an error'))

    await expect(api.get('/auth/me/')).rejects.toThrow('Gateway returned an error')
  })

  it('does not automatically retry rate-limited requests', async () => {
    const fetchMock = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(response(429, { error: 'Too many requests', retry_after: 60 }))

    await expect(
      api.postWithRetry('/auth/login/', { email: 'person@example.com' }),
    ).rejects.toThrow('Too many requests Please try again in 1 minute.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
