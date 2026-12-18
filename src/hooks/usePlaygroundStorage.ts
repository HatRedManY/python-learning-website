import { useEffect, useState } from 'react';

const KEY_CODE = 'python-lab:playground:code';
const KEY_STDIN = 'python-lab:playground:stdin';
const KEY_PACKAGES = 'python-lab:playground:packages';

const DEFAULT_CODE = `print("Привет из песочницы!")\n`;

export function usePlaygroundStorage() {
    const [code, setCode] = useState(
        () => localStorage.getItem(KEY_CODE) ?? DEFAULT_CODE,
    );
    const [stdin, setStdin] = useState(
        () => localStorage.getItem(KEY_STDIN) ?? '',
    );
    const [packages, setPackages] = useState<string[]>(() => {
        try {
            const raw = localStorage.getItem(KEY_PACKAGES);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed)
                ? parsed.filter((item): item is string => typeof item === 'string')
                : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem(KEY_CODE, code);
    }, [code]);

    useEffect(() => {
        localStorage.setItem(KEY_STDIN, stdin);
    }, [stdin]);

    useEffect(() => {
        localStorage.setItem(KEY_PACKAGES, JSON.stringify(packages));
    }, [packages]);

    return { code, setCode, stdin, setStdin, packages, setPackages };
}