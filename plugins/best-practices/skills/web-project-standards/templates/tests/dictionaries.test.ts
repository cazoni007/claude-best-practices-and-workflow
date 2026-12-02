import { describe, expect, it } from 'vitest';
import en from './dictionaries/en.json';
import es from './dictionaries/es.json';

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Every leaf path of a dictionary: "hero.eyebrow", "cause.highlights.0.text"... */
function leaves(value: Json, path = ''): Map<string, Json> {
  const out = new Map<string, Json>();
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value))
      leaves(child, path ? `${path}.${key}` : key).forEach((v, k) =>
        out.set(k, v)
      );
  } else out.set(path, value);
  return out;
}

const placeholders = (text: Json) =>
  typeof text === 'string' ? (text.match(/\{\w+\}/g) ?? []).sort() : [];

describe('dictionaries', () => {
  const esLeaves = leaves(es);
  const enLeaves = leaves(en);

  it('have exactly the same keys (including array items)', () => {
    expect([...enLeaves.keys()].sort()).toEqual([...esLeaves.keys()].sort());
  });

  it('have no empty texts', () => {
    for (const [lang, map] of [
      ['es', esLeaves],
      ['en', enLeaves],
    ] as const) {
      const empty = [...map].filter(([, v]) => v === '').map(([k]) => k);
      expect(empty, `empty texts in ${lang}`).toEqual([]);
    }
  });

  it('use the same {placeholders} in both languages', () => {
    for (const [key, text] of esLeaves) {
      expect(placeholders(enLeaves.get(key) ?? ''), key).toEqual(
        placeholders(text)
      );
    }
  });

  it('use a different anchor for each experience within a language', () => {
    for (const dict of [es, en]) {
      const anchors = Object.values(dict.experiences.items).map(i => i.anchor);
      expect(new Set(anchors).size).toBe(anchors.length);
    }
  });
});
