export const loadingState = (text = 'Loading…', lines = 4) => `
    <div class="skeleton" role="status">
        <span class="visually-hidden">${text}</span>
        ${'<span class="skeleton__line" aria-hidden="true"></span>'.repeat(lines)}
    </div>`;

export const errorState = (message) =>
    `<p class="state state--error" role="alert">${message}</p>`;

export const emptyState = (message, link = '') =>
    `<div class="state state--empty"><p>${message}</p>${link}</div>`;

export function timeAgo(timestamp) {
    const mins = Math.floor((Date.now() - timestamp) / 60000);
    return mins < 1 ? 'just now' : `${mins} min ago`;
}

export const roundLabel = (round = '') =>
    round.startsWith('Regular Season') ? `Matchday ${round.split(' - ').pop()}` : round;
