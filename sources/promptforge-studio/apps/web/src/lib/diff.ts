export type DiffOpType = 'ctx' | 'ins' | 'del';

export interface DiffOp {
  type: DiffOpType;
  text: string;
}

const DPY_CAP = 260000;

export function diffLines(aText: string, bText: string): DiffOp[] {
  const a = aText.split('\n');
  const b = bText.split('\n');

  if (a.length * b.length > DPY_CAP) {
    return [
      ...a.map((t): DiffOp => ({ type: 'del', text: t })),
      ...b.map((t): DiffOp => ({ type: 'ins', text: t })),
    ];
  }

  const n = a.length;
  const m = b.length;
  const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const ops: DiffOp[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ type: 'ctx', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: 'del', text: a[i] });
      i++;
    } else {
      ops.push({ type: 'ins', text: b[j] });
      j++;
    }
  }
  while (i < n) ops.push({ type: 'del', text: a[i++] });
  while (j < m) ops.push({ type: 'ins', text: b[j++] });
  return ops;
}

export function diffStats(ops: DiffOp[]): { ins: number; del: number } {
  let ins = 0;
  let del = 0;
  for (const op of ops) {
    if (op.type === 'ins') ins++;
    else if (op.type === 'del') del++;
  }
  return { ins, del };
}
