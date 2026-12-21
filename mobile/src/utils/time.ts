/**
 * Converts UTC time into local device time
 */

export function formatLocalGameTime(
    utcIso?: string | null,
    nbaGameDate?: string,
    statusText?: string
): string | null {
    if (!utcIso) return null;
    if (statusText && statusText.toUpperCase().includes('TBD')) return null;

    const date = new Date(utcIso);
    if (Number.isNaN(date.getTime())) return null;

    const timeStr = new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);

    if(nbaGameDate) {
        const localDateStr = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, '0'),
            String(date.getDate()).padStart(2, '0'),
        ].join('-');
        if (localDateStr > nbaGameDate) {
            return `${timeStr} (+1d)`;
        }
    }
    return timeStr;
}
