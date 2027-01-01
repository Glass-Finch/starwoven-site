import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { callAllChannelingModels, callClaude } from '../ai'
import { moderateIntention } from '../moderation'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const openAI = (content: string) =>
  json({
    choices: [{ message: { content } }],
    usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
  })
const refused = () => json({ error: { message: 'invalid x-api-key' } }, 401)
const signal = () => new AbortController().signal
const sentBody = (call: number) => JSON.parse(vi.mocked(fetch).mock.calls[call][1]?.body as string)

describe('callClaude', () => {
  beforeEach(() => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-anthropic')
    vi.stubEnv('OPENAI_API_KEY', 'test-openai')
    vi.stubGlobal('fetch', vi.fn())
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('reads the text that follows a thinking block', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      json({
        content: [
          { type: 'thinking', thinking: '' },
          { type: 'text', text: 'The tide is in.' },
        ],
      })
    )
    const result = await callClaude('claude-sonnet-5-6', 'prompt', signal(), 100, 0.9)
    expect(result.content).toBe('The tide is in.')
    expect(result.standIn).toBeUndefined()
  })

  it('never sends a temperature to a Claude 5 model, and keeps it for Opus 4.6', async () => {
    vi.mocked(fetch).mockImplementation(async () =>
      json({ content: [{ type: 'text', text: 'yes' }] })
    )
    await callClaude('claude-sonnet-5-6', 'prompt', signal(), 100, 0.9)
    await callClaude('claude-opus-4-6', 'prompt', signal(), 100, 0.9)
    expect(sentBody(0)).not.toHaveProperty('temperature')
    expect(sentBody(0).output_config).toEqual({ effort: 'low' })
    expect(sentBody(1).temperature).toBe(0.9)
    expect(sentBody(1)).not.toHaveProperty('output_config')
  })

  it('hands the prompt to GPT-4.1 when Anthropic refuses the key, and says so', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(refused()).mockResolvedValueOnce(openAI('Still here.'))
    const result = await callClaude('claude-sonnet-5-6', 'prompt', signal(), 100, 0.9)
    expect(result.content).toBe('Still here.')
    expect(result.standIn).toBe('GPT-4.1, standing in')
    expect(result.tokenUsage?.pricingKey).toBe('gpt-4.1')
  })

  it('still screens an intention when Anthropic refuses the key', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(refused())
      .mockResolvedValueOnce(openAI('{"allowed": false, "category": "pii", "confidence": 0.9}'))
    const result = await moderateIntention('intention', 'cosmos')
    expect(result.allowed).toBe(false)
    expect(result.category).toBe('pii')
  })

  it('leaves no oracle silent when only the Anthropic key is refused', async () => {
    vi.stubEnv('GOOGLE_API_KEY', 'test-google')
    vi.mocked(fetch).mockImplementation(async (url) => {
      if (String(url).includes('anthropic')) return refused()
      if (String(url).includes('googleapis'))
        return json({
          candidates: [
            { content: { parts: [{ thought: true, text: 'hm' }, { text: 'An echo.' }] } },
          ],
        })
      return openAI('A voice.')
    })
    const responses = await callAllChannelingModels('prompt')
    const luna = responses.find((r) => r.oracle === 'Luna')
    expect(luna?.status).toBe('success')
    expect(luna?.standIn).toBe('GPT-4.1, standing in')
  })
})
