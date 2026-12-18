import { describe, expect, it } from 'vitest';

import { brandMentions, run } from '../src/run.js';
import { createClient } from '../src/searlo.js';
import { routeFetch, runActor, silentLog } from './harness.js';

const answerFor = (engine) => ({
    success: true,
    searchParameters: { q: 'best crm', type: 'ai', engine },
    answer: `${engine} says HubSpot and Pipedrive.`,
    answerMarkdown: `**${engine}** says HubSpot and Pipedrive.`,
    // The API's shape: citations carry url and domain; sources is the list of cited domains.
    citations: [
        { index: 1, title: 'Best CRMs', url: 'https://www.pipedrive.com/en/blog/best-crm', domain: 'pipedrive.com' },
        { index: 2, title: 'Review', url: 'https://example.com/crm-review', domain: 'example.com' },
    ],
    sources: ['pipedrive.com', 'example.com'],
    related: ['crm for agencies'],
    model: 'auto',
    cached: false,
    fetchedAt: '2026-10-04T12:00:00.000Z',
});

async function execute(input, routes) {
    const { fetch, calls } = routeFetch(routes);
    const client = createClient({ apiKey: 'sk_test', fetch, sleep: async () => {} });
    const pushed = [];
    const result = await run({ input, client, pushData: async (items) => pushed.push(...items), log: silentLog });
    return { result, pushed, calls };
}

describe('AI answers', () => {
    it('asks every prompt on every engine', async () => {
        const { pushed, calls, result } = await execute(
            { prompts: ['best crm', 'cheapest crm'], engines: ['chatgpt', 'gemini', 'bard'] },
            { '/search/ai': (url) => [200, answerFor(url.searchParams.get('engine'))] },
        );
        expect(calls.map((c) => `${c.params.engine}:${c.params.q}`).sort()).toEqual([
            'chatgpt:best crm',
            'chatgpt:cheapest crm',
            'gemini:best crm',
            'gemini:cheapest crm',
        ]);
        expect(calls.every((c) => c.params.cache === undefined)).toBe(true);
        expect(pushed).toHaveLength(4);
        const first = pushed.find((p) => p.engine === 'gemini' && p.prompt === 'best crm');
        expect(first).toEqual({
            prompt: 'best crm',
            engine: 'gemini',
            answer: '**gemini** says HubSpot and Pipedrive.',
            citations: answerFor('gemini').citations,
            sources: answerFor('gemini').sources,
            related: ['crm for agencies'],
            model: 'auto',
            cached: false,
            fetchedAt: '2026-10-04T12:00:00.000Z',
        });
        expect(result.statusMessage).toMatch(/4 answers for 2 prompts on 2 engines/);
    });

    it('defaults to ChatGPT and can force fresh answers', async () => {
        const { calls } = await execute(
            { prompts: ['q'], freshAnswers: true },
            { '/search/ai': () => [200, answerFor('chatgpt')] },
        );
        expect(calls[0].params).toEqual({ q: 'q', engine: 'chatgpt', cache: 'false' });
    });

    it('tracks brands in the answer and in the cited sources', async () => {
        const { pushed } = await execute(
            { prompts: ['best crm'], brands: ['HubSpot', 'pipedrive.com', 'Salesforce'] },
            { '/search/ai': () => [200, answerFor('chatgpt')] },
        );
        expect(pushed[0].brandMentions).toEqual([
            { brand: 'HubSpot', inAnswer: true, cited: false },
            { brand: 'pipedrive.com', inAnswer: false, cited: true },
            { brand: 'Salesforce', inAnswer: false, cited: false },
        ]);
    });

    it('records an engine that fails and keeps going', async () => {
        const { pushed, result } = await execute(
            { prompts: ['q'], engines: ['copilot', 'chatgpt'] },
            {
                '/search/ai': (url) =>
                    url.searchParams.get('engine') === 'copilot'
                        ? [
                              403,
                              {
                                  success: false,
                                  code: 'FEATURE_NOT_AVAILABLE',
                                  message: 'copilot is switched off on this deployment.',
                                  retryable: false,
                              },
                          ]
                        : [200, answerFor('chatgpt')],
            },
        );
        const failed = pushed.find((p) => p.engine === 'copilot');
        expect(failed).toEqual({ prompt: 'q', engine: 'copilot', error: expect.stringMatching(/switched off/) });
        expect(pushed.find((p) => p.engine === 'chatgpt').answer).toMatch(/chatgpt/);
        expect(result.statusMessage).toMatch(/1 failed/);
    });

    it('stops when credits run out', async () => {
        await expect(
            execute(
                { prompts: ['q'] },
                { '/search/ai': () => [402, { success: false, message: 'Insufficient credits.' }] },
            ),
        ).rejects.toThrow(/Not enough Searlo credits/);
    });

    it('does not offer Perplexity, which the API has switched off', async () => {
        const { calls } = await execute(
            { prompts: ['q'], engines: ['perplexity'] },
            { '/search/ai': () => [200, answerFor('chatgpt')] },
        );
        expect(calls.map((c) => c.params.engine)).toEqual(['chatgpt']);
    });

    it('accepts plain strings as sources', () => {
        expect(brandMentions(['acme'], 'Nothing here.', [], ['acme.com'])).toEqual([
            { brand: 'acme', inAnswer: false, cited: true },
        ]);
    });
});

describe('the actor end to end', () => {
    it('writes answers to the dataset', async () => {
        const { code, items, requests } = await runActor({
            input: { apiKey: 'sk_e2e', prompts: ['best crm'], engines: ['gemini'], brands: ['HubSpot'] },
            routes: { '/search/ai': () => [200, answerFor('gemini')] },
        });
        expect(code).toBe(0);
        expect(items).toHaveLength(1);
        expect(items[0]).toMatchObject({ engine: 'gemini', brandMentions: [{ brand: 'HubSpot', inAnswer: true }] });
        expect(requests[0]).toMatchObject({ path: '/search/ai', apiKey: 'sk_e2e' });
    }, 60_000);
});
