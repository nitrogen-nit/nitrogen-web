/**
 * Đọc công thức hóa học. Hiểu cả hai cách viết:
 *  - mã nội bộ bằng ASCII: `SO4^2-`, `[Ag(NH3)2]^+`, `NH3(g)`
 *  - chữ hiển thị: `SO₄²⁻`, `H₂↑`
 */
const SUBSCRIPTS = '₀₁₂₃₄₅₆₇₈₉';
const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

export interface Composition {
  atoms: Record<string, number>;
  charge: number;
}

function toAscii(text: string): string {
  let result = '';
  let inCharge = false;
  for (const char of text) {
    const sub = SUBSCRIPTS.indexOf(char);
    const sup = SUPERSCRIPTS.indexOf(char);
    if (sub >= 0) {
      result += sub;
    } else if (sup >= 0 || char === '⁺' || char === '⁻') {
      if (!inCharge) {
        result += '^';
        inCharge = true;
      }
      result += sup >= 0 ? sup : char === '⁺' ? '+' : '-';
    } else if (char !== '↑' && char !== '↓') {
      result += char;
    }
  }
  return result;
}

export function parseFormula(text: string): Composition {
  const [body, chargeText = ''] = toAscii(text.trim()).replace('(g)', '').split('^');
  const stack: Record<string, number>[] = [{}];
  const tokens = body.match(/[A-Z][a-z]?|\d+|[()[\]]/g) ?? [];
  if (tokens.join('') !== body) {
    throw new Error(`Không đọc được công thức "${text}"`);
  }
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token === '(' || token === '[') {
      stack.push({});
      continue;
    }
    const next = Number(tokens[i + 1]);
    const count = Number.isNaN(next) ? 1 : next;
    const group = token === ')' || token === ']' ? stack.pop() : { [token]: 1 };
    const target = stack[stack.length - 1];
    for (const [element, amount] of Object.entries(group ?? {})) {
      target[element] = (target[element] ?? 0) + amount * count;
    }
    if (!Number.isNaN(next)) {
      i += 1;
    }
  }
  const charge = chargeText
    ? (Number(chargeText.slice(0, -1)) || 1) * (chargeText.endsWith('-') ? -1 : 1)
    : 0;
  return { atoms: stack[0], charge };
}

export function toLabel(code: string): string {
  const [body, charge = ''] = code.replace('(g)', '').split('^');
  return (
    body.replace(/\d/g, (digit) => SUBSCRIPTS[Number(digit)]) +
    charge
      .replace(/\d/g, (digit) => SUPERSCRIPTS[Number(digit)])
      .replace('+', '⁺')
      .replace('-', '⁻')
  );
}

export function sumCompositions(items: { count: number; formula: string }[]): Composition {
  const total: Composition = { atoms: {}, charge: 0 };
  for (const { count, formula } of items) {
    const part = parseFormula(formula);
    total.charge += part.charge * count;
    for (const [element, amount] of Object.entries(part.atoms)) {
      total.atoms[element] = (total.atoms[element] ?? 0) + amount * count;
    }
  }
  return total;
}

/** Tách `2Na + 2HCl → 2NaCl + H₂↑` thành hai vế, mỗi vế gồm hệ số và công thức. Mũi tên có thể là `⇌`. */
export function parseEquation(equation: string) {
  const [left, right] = equation.split(/→|⇌/).map((side) =>
    side.split(' + ').map((term) => {
      const match = /^(\d*)(.+)$/.exec(term.trim());
      return { count: Number(match?.[1]) || 1, formula: match?.[2] ?? '' };
    }),
  );
  return { left, right };
}
