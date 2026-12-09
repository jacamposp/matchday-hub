export const loadingState = (text = 'Loading…') =>
    `<p class="state state--loading" role="status">${text}</p>`;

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
