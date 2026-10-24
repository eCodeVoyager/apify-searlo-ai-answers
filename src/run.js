import { isFatal } from './searlo.js';
import { cleanList, mapLimit } from './util.js';

// The engines the Searlo API serves. Perplexity is not offered: it is switched
// off on the API. The live list is GET /search/capabilities.
export const ENGINES = ['chatgpt', 'gemini', 'copilot', 'aimode', 'grok'];

const citedText = (entries) =>
    entries
        .map((entry) =>
            typeof entry === 'string'
                ? entry
                : [entry?.link, entry?.url, entry?.domain, entry?.title].filter(Boolean).join(' '),
        )
        .join('\n')
        .toLowerCase();

/** For each brand: does the answer name it, and does a cited source match it? */
export function brandMentions(brands, answer, citations, sources) {
    const answerText = String(answer ?? '').toLowerCase();
    const cited = citedText([...citations, ...sources]);
    return brands.map((brand) => {
        const needle = brand.toLowerCase();
        return { brand, inAnswer: answerText.includes(needle), cited: cited.includes(needle) };
    });
}

/**
 * Ask each prompt on each chosen AI answer engine. One dataset item per
 * prompt and engine, with the answer, its citations and the cited domains.
 * Each answer is billed in Searlo credits to the user's key; the price per
 * answer is on https://searlo.tech/pricing.
 */
export async function run({ input, client, pushData, log }) {
    const prompts = cleanList(input.prompts);
    if (prompts.length === 0) throw new Error('Add at least one prompt.');
    const engines = cleanList(input.engines).filter((e) => ENGINES.includes(e));
    if (engines.length === 0) engines.push('chatgpt');
    const brands = cleanList(input.brands);
    const cache = input.freshAnswers === true ? false : undefined;

    const jobs = prompts.flatMap((prompt) => engines.map((engine) => ({ prompt, engine })));
    let failed = 0;

    await mapLimit(jobs, 3, async ({ prompt, engine }) => {
        let item;
        try {
            const body = await client.get('/search/ai', { q: prompt, engine, cache }, { timeoutMs: 150_000 });
            const answer = body.answerMarkdown || body.answer || '';
            const citations = Array.isArray(body.citations) ? body.citations : [];
            const sources = Array.isArray(body.sources) ? body.sources : [];
            item = {
                prompt,
                engine,
                answer,
                citations,
                sources,
                related: body.related ?? [],
                model: body.model || undefined,
                cached: body.cached === true,
                fetchedAt: body.fetchedAt,
            };
            if (brands.length > 0) item.brandMentions = brandMentions(brands, answer, citations, sources);
            log.info(`${engine}: "${prompt}" answered with ${citations.length} citations`);
        } catch (error) {
            if (isFatal(error)) throw error;
            failed++;
            log.warning(`${engine}: "${prompt}" failed: ${error.message}`);
            item = { prompt, engine, error: error.message };
        }
        await pushData([item]);
    });

    const failures = failed ? `, ${failed} failed` : '';
    return {
        items: jobs.length,
        statusMessage: `Done: ${jobs.length - failed} answers for ${prompts.length} prompts on ${engines.length} engines${failures}. Searlo API calls: ${client.calls()}.`,
    };
}
