export type ComparisonMode = 'exact' | 'trim';

export type OutputCheck = { type: 'output'; expectedStdout: string; comparison: ComparisonMode };
export type AstCheck = {
    type: 'ast';
    requireNodes?: string[];
    forbidNodes?: string[];
    forbidLiterals?: unknown[];
};
export type FunctionCase = { args: unknown[]; expected: unknown };
export type FunctionCheck = { type: 'function'; functionName: string; cases: FunctionCase[] };
export type RegexCheck = { type: 'regex'; pattern: string; flags?: string };
export type JsonCheck = { type: 'json'; expected: unknown };
export type ContainsCheck = { type: 'contains'; substring: string; caseSensitive?: boolean };
export type Check =
    | OutputCheck
    | AstCheck
    | FunctionCheck
    | RegexCheck
    | JsonCheck
    | ContainsCheck;

export type CustomVerdict = { passed: boolean; message?: string };

export type ImageResult = { label: string; base64: string };

export type Task = {
    id: string;
    title: string;
    description: string;
    starterCode: string;
    checks?: Check[];
    validator?: string;
    stdin?: string;
    packages?: string[];
    sampleImage?: string;
    sampleFiles?: Record<string, string>;
};

export type LessonBlock =
    | { type: 'markdown'; content: string }
    | { type: 'code'; starterCode: string; output: 'stdout' | 'image' | 'plot'; caption?: string }
    | { type: 'image'; src: string; alt?: string };

export type Lesson = {
    id: string;
    title: string;
    description: string;
    topic: 'basics' | 'conditions' | 'loops' | 'strings' | 'lists' | 'dicts' | 'functions' | 'errors';
    blocks: LessonBlock[];
    relatedTaskId?: string;
};