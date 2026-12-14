// Which candles are still lit.
export function createCandles(count) {
  let lit = Array(count).fill(true);
  return {
    lit: () => [...lit],
    litCount: () => lit.filter(Boolean).length,
    putOut(index) {
      if (!lit[index]) return false;
      lit[index] = false;
      return true;
    },
    putOutNext() {
      const index = lit.indexOf(true);
      if (index !== -1) lit[index] = false;
      return index;
    },
    relight() {
      lit = Array(count).fill(true);
    },
    allOut: () => !lit.includes(true),
  };
}
