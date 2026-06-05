import {
  Diff,
  diff_match_patch,
  DIFF_EQUAL,
  DIFF_DELETE,
  DIFF_INSERT
} from 'diff-match-patch';

export { DIFF_EQUAL, DIFF_DELETE, DIFF_INSERT };

type TextDifferencesOpions = {
  /** Old string to be diffed. */
  text1: any;
  /** New string to be diffed. */
  text2: any;
};

const diffMatchPatch = new diff_match_patch();

const findDifferences = (
  text1: TextDifferencesOpions['text1'],
  text2: TextDifferencesOpions['text2']
) => diffMatchPatch.diff_main(String(text1), String(text2), false);

/**
 * Find the differences between two texts in human-readable words.
 *
 * Results structure: [{ 1, 'Goodbye' }, { 0, ' world.' }, { -1, 'Hello'}]
 *
 * which means: add 'Goodbye', keep ' world.' and delete 'Hello'
 *
 * Refers to https://github.com/google/diff-match-patch/wiki/Line-or-Word-Diffs
 */
export const textDifferencesWordMode = (
  opts: TextDifferencesOpions
): Diff[] => {
  const text1 = String(opts.text1);
  const text2 = String(opts.text2);
  const charsAndLines = diffMatchPatch.diff_linesToChars_(text1, text2);
  const lineText1 = charsAndLines.chars1;
  const lineText2 = charsAndLines.chars2;
  const lineArray = charsAndLines.lineArray;
  const diffs = findDifferences(lineText1, lineText2);
  diffMatchPatch.diff_charsToLines_(diffs, lineArray);
  return diffs;
};

/**
 * Whether the two texts has differences
 */
export const hasDifferences = (opts: TextDifferencesOpions): boolean => {
  const diffs = findDifferences(opts.text1, opts.text2);
  return diffMatchPatch.diff_levenshtein(diffs) !== 0;
};
