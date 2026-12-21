import { describe, it, expect } from 'vitest';
import {
  preProcessingRules,
  interLanguageRules,
  sindarinPostProcessingRules as postProcessingRules,
  preProcessingRuleKeys,
  interLanguageRuleKeys,
  sindarinPostProcessingRuleKeys as postProcessingRuleKeys,
} from '../src/conversions.js';

describe('Conversion Rules', () => {
  describe('Pre-processing Rules', () => {
    it('should export preProcessingRuleKeys', () => {
      expect(Array.isArray(preProcessingRuleKeys)).toBe(true);
      expect(preProcessingRuleKeys.length).toBeGreaterThan(0);
    });

    it('pre-digraphs-to-single: converts digraphs to single characters', () => {
      const rule = preProcessingRules['pre-digraphs-to-single'];
      expect(rule).toBeDefined();
      expect(rule.orderId).toBe('PRE-01');

      // Test UPPERCASE digraph conversions (case-sensitive: TH → θ, th stays literal)
      expect(rule.mechanic('TH').out).toBe('θ');
      expect(rule.mechanic('DH').out).toBe('ð');
      expect(rule.mechanic('CH').out).toBe('x');
      expect(rule.mechanic('NG').out).toBe('ŋ');
      expect(rule.mechanic('PH').out).toBe('ɸ');
      expect(rule.mechanic('HW').out).toBe('ʍ');
      expect(rule.mechanic('GW').out).toBe('ƣ');
      expect(rule.mechanic('GH').out).toBe('ɣ');
      expect(rule.mechanic('SS').out).toBe('ſ');

      // Lowercase digraphs stay literal (new behavior)
      expect(rule.mechanic('th').out).toBe('th');
      expect(rule.mechanic('dh').out).toBe('dh');
      expect(rule.mechanic('ng').out).toBe('ng');

      // Note: lh and rh are commented out in DIGRAPH_MAP
      // expect(rule.mechanic('lh').out).toBe('λ');
      // expect(rule.mechanic('rh').out).toBe('ꞧ');

      // Test aspirated stops (non-ASCII, always convert)
      expect(rule.mechanic('kʰ').out).toBe('ꝁ');
      expect(rule.mechanic('pʰ').out).toBe('ƥ');
      expect(rule.mechanic('tʰ').out).toBe('ŧ');

      // Test voiceless sonorants (IPA, always convert)
      expect(rule.mechanic('j̊').out).toBe('ʝ');
      expect(rule.mechanic('l̥').out).toBe('λ');
      expect(rule.mechanic('m̥').out).toBe('ᵯ');
      expect(rule.mechanic('n̥').out).toBe('ꞃ');
      expect(rule.mechanic('r̥').out).toBe('ꞧ');
      expect(rule.mechanic('r̥aba').out).toBe('ꞧaba');
      expect(rule.mechanic('m̥al+n̥aeð').morphemes).toEqual(['ᵯal', 'ꞃaeð']);

      // Test full word with UPPERCASE digraphs
      expect(rule.mechanic('iTHil').out).toBe('iθil');
      expect(rule.mechanic('THorondor').out).toBe('θorondor');
    });

    it('pre-digraphs-to-single: separates literal and legacy input modes', () => {
      const rule = preProcessingRules['pre-digraphs-to-single'];

      // Literal mode (default): j and y remain distinct across word and morphemes
      const literal = rule.mechanic('ja+dy', { inputMode: 'literal' });
      expect(literal.out).toBe('jady');
      expect(literal.morphemes).toEqual(['ja', 'dy']);
      expect(literal.morphemes.join('')).toBe(literal.out);
      expect(rule.mechanic('Ya+dy').out).toBe('yady');
      expect(rule.mechanic('ȳ').out).toBe('ȳ');
      expect(rule.mechanic('y\u0304').out).toBe('ȳ');
      expect(rule.mechanic('j̊a').out).toBe('ʝa');

      // Legacy mode: plain y/Y → j while marked vowels (composed or decomposed) stay vocalic
      const legacy = rule.mechanic('ja+dy', { inputMode: 'legacy' });
      expect(legacy.out).toBe('jadj');
      expect(legacy.morphemes).toEqual(['ja', 'dj']);
      expect(legacy.morphemes.join('')).toBe(legacy.out);
      expect(rule.mechanic('Yulma', { inputMode: 'legacy' }).out).toBe('julma');
      expect(rule.mechanic('ȳ', { inputMode: 'legacy' }).out).toBe('ȳ');
      expect(rule.mechanic('y\u0304', { inputMode: 'legacy' }).out).toBe('ȳ');
      expect(rule.mechanic('y\u0301', { inputMode: 'legacy' }).out).toBe('ý');
      expect(rule.mechanic('y\u0306', { inputMode: 'legacy' }).out).toBe('y\u0306');
      expect(rule.mechanic('j̊a', { inputMode: 'legacy' }).out).toBe('ʝa');
    });
  });

  describe('Inter-language Rules', () => {
    it('should export interLanguageRuleKeys (may be empty)', () => {
      expect(Array.isArray(interLanguageRuleKeys)).toBe(true);
      // Currently empty, but structure exists
    });

    it('interLanguageRules object exists', () => {
      expect(typeof interLanguageRules).toBe('object');
    });
  });

  describe('Post-processing Rules', () => {
    it('should export postProcessingRuleKeys', () => {
      expect(Array.isArray(postProcessingRuleKeys)).toBe(true);
      expect(postProcessingRuleKeys.length).toBeGreaterThan(0);
    });

    it('post-single-to-digraphs: converts single characters back to digraphs', () => {
      const rule = postProcessingRules['post-single-to-digraphs'];
      expect(rule).toBeDefined();
      expect(rule.orderId).toBe('POST-01');

      // Test basic single-char to digraph conversions
      expect(rule.mechanic('θ').out).toBe('th');
      expect(rule.mechanic('ð').out).toBe('dh');
      expect(rule.mechanic('x').out).toBe('ch');
      expect(rule.mechanic('ŋ').out).toBe('ng');
      expect(rule.mechanic('ɸ').out).toBe('ph');
      expect(rule.mechanic('λ').out).toBe('lh');
      expect(rule.mechanic('ꞧ').out).toBe('rh');
      // Note: ʍ maps to 'wh' in SINGLE_TO_DIGRAPH_MAP
      expect(rule.mechanic('ʍ').out).toBe('wh');
      expect(rule.mechanic('ƣ').out).toBe('gw');
      expect(rule.mechanic('ɣ').out).toBe('gh');
      expect(rule.mechanic('ſ').out).toBe('ss');

      // Test aspirated stops convert back to regular text (no phonetic symbols)
      expect(rule.mechanic('ꝁ').out).toBe('ch');
      expect(rule.mechanic('ƥ').out).toBe('ph');
      expect(rule.mechanic('ŧ').out).toBe('th');

      // Test full word
      expect(rule.mechanic('iθil').out).toBe('ithil');
      expect(rule.mechanic('θorondor').out).toBe('thorondor');
    });

    it('post-single-to-digraphs: renders initial j as i while preserving initial y', () => {
      const rule = postProcessingRules['post-single-to-digraphs'];

      expect(rule.mechanic('ja').out).toBe('ia');
      expect(rule.mechanic('ya').out).toBe('ya');
      expect(rule.mechanic('ylv').out).toBe('ylf');
      expect(rule.mechanic('yrx').out).toBe('yrch');
      expect(rule.mechanic('ȳ').out).toBe('ŷ');
      expect(rule.mechanic('jaja').out).toBe('iaya');
    });
  });

  describe('Round-trip conversion', () => {
    it('should preserve text when converting to single chars and back', () => {
      const preRule = preProcessingRules['pre-digraphs-to-single'];
      const postRule = postProcessingRules['post-single-to-digraphs'];

      // Note: Now case-sensitive - uppercase digraphs convert, lowercase stay literal
      // After round-trip, uppercase digraphs become lowercase (canonical form)
      const testCases = [
        { input: 'iTHil', expected: 'ithil' },
        { input: 'THorondor', expected: 'thorondor' },
        { input: 'eDHil', expected: 'edhil' },
        { input: 'galaDH', expected: 'galadh' },
        { input: 'meleTH', expected: 'meleth' },
        { input: 'aNGband', expected: 'angband' },
        { input: 'GWaiTH', expected: 'gwaith' },
        // 'HWesta' excluded - HW → ʍ → wh (different but equivalent)
      ];

      testCases.forEach(({ input, expected }) => {
        const toSingle = preRule.mechanic(input).out;
        const backToDigraph = postRule.mechanic(toSingle).out;
        expect(backToDigraph).toBe(expected);
      });
    });

    it('should convert aspirated stops to regular text through round-trip', () => {
      const preRule = preProcessingRules['pre-digraphs-to-single'];
      const postRule = postProcessingRules['post-single-to-digraphs'];

      // Aspirated stops convert to regular digraphs (no phonetic symbols in output)
      expect(postRule.mechanic(preRule.mechanic('kʰjabab').out).out).toBe('chyabab');
      expect(postRule.mechanic(preRule.mechanic('pʰelga').out).out).toBe('phelga');
      expect(postRule.mechanic(preRule.mechanic('tʰáni').out).out).toBe('tháni');
    });
  });
});

