export type ComparisonMode = 'exact' | 'trim';

export type OutputCheck = {
    type: 'output';
    expectedStdout: string;
    comparison:
    ComparisonMode
};

export type AstCheck = {
    type: 'ast';
    requireNodes?: string[];
    forbidNodes?: string[]
};

export type FunctionCase = {
    args: unknown[];
    expected: unknown
};

export type FunctionCheck = {
    type: 'function';
    functionName: string; cases:
    FunctionCase[]
};

export type Check = OutputCheck | AstCheck | FunctionCheck;

export type CustomVerdict = {
    passed: boolean;
    message?: string
};

export type Task = {
    id: string;
    title: string;
    description: string;
    starterCode: string;
    checks?: Check[];
    validator?: string;
};
