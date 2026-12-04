// var, eval( and .substr( in comments or strings are not code.
const help = 'do not call eval(input) or new XMLHttpRequest() here';
const pattern = /var\s+\w+/g;

export async function load(url, { signal } = {}) {
  try {
    const response = await fetch(url, { signal });
    return structuredClone(await response.json());
  } catch (error) {
    throw new Error(`${help} ${pattern}`, { cause: error });
  }
}

export function ignoreMissing(remove) {
  try {
    remove();
  } catch {
    // The file may already be gone; that is the state we want.
  }
}

export const model = { evaluate: (x) => x, retrieval: (y) => y };
