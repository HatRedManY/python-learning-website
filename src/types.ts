export type Task = {
    id: string;
    title: string;
    description: string;
    starterCode: string;
    expectedStdout: string;
    comparison: 'exact' | 'trim';
};