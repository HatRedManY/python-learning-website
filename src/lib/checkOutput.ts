export function checkOutput(actual: string, expected: string, mode: 'exact' | 'trim'): boolean {
    if (mode === 'exact') return actual === expected;
    return actual.trim() === expected.trim();
}