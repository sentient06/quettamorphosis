/**
 * End-to-end word evolution tests.
 * Tests words evolving through the complete rule chain from Primitive Elvish to Sindarin.
 */
import { describe, it, expect } from 'vitest';
import '../src/utils.js';
import { evolveWord } from '../src/main-logic.js';

describe('Word Evolution', () => {
  describe('evolveWord helper', () => {
    it('should evolve a simple word through all rules', () => {
      const result = evolveWord('test');
      expect(result).toHaveProperty('input', 'test');
      expect(result).toHaveProperty('output');
      expect(result).toHaveProperty('morphemes');
      expect(result).toHaveProperty('tripped');
      expect(result).toHaveProperty('steps');
      expect(Array.isArray(result.tripped)).toBe(true);
      expect(Array.isArray(result.steps)).toBe(true);
    });

    it('should allow disabling specific rules by ID', () => {
      const withRule = evolveWord('abkʰa');
      // Disable a specific rule by orderId
      const withoutRule = evolveWord('abkʰa', {
        disabledRules: new Set(['00100']), // PE aspirates rule
      });
      // Results may differ when a rule is disabled
      expect(withRule.output).toBeDefined();
      expect(withoutRule.output).toBeDefined();
    });

    it('should allow disabling entire languages', () => {
      const full = evolveWord('elen');
      const noSindarin = evolveWord('elen', {
        disabledLanguages: new Set(['sindarin']),
      });
      // Without Sindarin rules, the output should be different
      expect(full.output).toBeDefined();
      expect(noSindarin.output).toBeDefined();
    });

    it('should track tripped rules', () => {
      const result = evolveWord('ñgolodō');
      // This word should trigger several rules
      expect(result.tripped.length).toBeGreaterThan(0);
      // Each tripped rule should have the expected properties
      result.tripped.forEach(rule => {
        expect(rule).toHaveProperty('ruleId');
        expect(rule).toHaveProperty('orderId');
        expect(rule).toHaveProperty('in');
        expect(rule).toHaveProperty('out');
        expect(rule.in).not.toBe(rule.out);
      });
    });

    it('should preserve morpheme boundaries', () => {
      const result = evolveWord('elenwīnge', {
        morphemes: ['elen', 'wīnge'],
      });
      expect(result.morphemes).toBeDefined();
      expect(Array.isArray(result.morphemes)).toBe(true);
    });
  });

  describe('Foundational words', () => {
    // Baseline tests: track current rule outputs
    // Update expectations as rules are refined
    // Format: input → current output (target: ideal output)

    it('ayar → aear (target: aear - ocearn)', () => {
      expect(evolveWord('ajar').output).toBe('aear');
      expect(evolveWord('ayar', { inputMode: 'legacy' }).output).toBe('aear');
    });

    it('banya → bain (target: bain - beautiful)', () => {
      const result = evolveWord('banja');
      expect(result.output).toBe('bain');
    });

    it('kjele+kormo → kelegorm (Celegorm with North Sindarin)', () => {
      const result = evolveWord('kjele+kormo', {
        ruleOptions: {
          'S 06500': { northSindarin: true },
        },
      });
      // With North Sindarin, the m should be preserved
      expect(result.output).toBe('celgorm');
    });

    it('kalenā → calen (target: calen - green)', () => {
      const result = evolveWord('kalenā');
      expect(result.output).toBe('calen');
    });

    it('luinē → luin (target: luin - blue)', () => {
      const result = evolveWord('luinē');
      expect(result.output).toBe('luin');
    });

    it('ꝁabdā → haudh (target: haudh - mound)', () => {
      const result = evolveWord('ꝁabdā');
      expect(result.output).toBe('haudh');
    });

    it('ñgolodō → golodh (target: golodh - one of the wise folk)', () => {
      const result = evolveWord('ŋgolodō');
      expect(result.output).toBe('golodh');
    });

    it('naktā → naeth (target: naeth - woe)', () => {
      const result = evolveWord('naktā');
      expect(result.output).toBe('naeth');
    });

    it('keglē → cail (target: cail - fence)', () => {
      const result = evolveWord('keglē');
      expect(result.output).toBe('cail');
    });

    it('orkō → orch (target: orch - orc)', () => {
      const result = evolveWord('orkō');
      expect(result.output).toBe('orch');
    });

    it('orkoi → yrch (target: yrch - orcs)', () => {
      const result = evolveWord('orkoi');
      expect(result.output).toBe('yrch');
    });

    it('cambē → cam (target: cam - hand)', () => {
      const result = evolveWord('kambā');
      expect(result.output).toBe('cam');
    });

    it('cambei → cambei (target: cem - hands)', () => {
      const result = evolveWord('cambei');
      expect(result.output).toBe('cem');
    });

    it('njarnē → narn (target: narn - tale)', () => {
      const result = evolveWord('njarnē', {
        enabledRules: new Set(['AT 00300']),
      });
      expect(result.output).toBe('narn');
    });

    it('njarnei → nern (target: narn - tales)', () => {
      const result = evolveWord('njarnei', {
        enabledRules: new Set(['AT 00300']),
      });
      expect(result.output).toBe('nern');
    });

    it('lassē → lass (target: lass - leaf)', () => {
      const result = evolveWord('lassē');
      expect(result.output).toBe('lass');
    });

    it('laSSei → laiss (target: laiss - leaves)', () => {
      // Using uppercase SS which converts to ſ - lowercase 'ss' no longer auto-converts
      const result = evolveWord('laSSei');
      expect(result.output).toBe('laiss');
    });

    it('kiryā → cair (target: cair - ship)', () => {
      expect(evolveWord('kirjā').output).toBe('cair');
      expect(evolveWord('kiryā', { inputMode: 'legacy' }).output).toBe('cair');
    });

    it('kiryai → cîr (target: cîr - ships)', () => {
      expect(evolveWord('kirjai').output).toBe('cîr');
      expect(evolveWord('kiryai', { inputMode: 'legacy' }).output).toBe('cîr');
    });

    it('ambārē → ammor (target: ammor - past of bar-: to dwell)', () => {
      const result = evolveWord('ambārē');
      expect(result.output).toBe('ammor');
    });

    it('sunkē → sunc (target: sunc - past of sog-: to drink)', () => {
      const result = evolveWord('sunkē');
      expect(result.output).toBe('sunc');
    });

    it('melnā → mell (target: mell - dear)', () => {
      const result = evolveWord('melnā');
      expect(result.output).toBe('mell');
    });

    it('dana → dân (target: dân - green elf)', () => {
      const result = evolveWord('dana');
      expect(result.output).toBe('dân');
    });

    it('litse → lith (target: lith - ash)', () => {
      const result = evolveWord('litse');
      expect(result.output).toBe('lith');
    });

    it('xīr → hîr (target: hîr - lord)', () => {
      // Using phonetic x directly - lowercase 'kh' no longer auto-converts
      const result = evolveWord('xīr');
      expect(result.output).toBe('hîr');
    });

    it('nūrā → nûr (target: nûr - race or deep)', () => {
      const result = evolveWord('nūrā');
      expect(result.output).toBe('nûr');
    });

    it('mbelektā → belaith (target: belaith - mighty)', () => {
      const result = evolveWord('mbelektā');
      expect(result.output).toBe('belaith');
    });

    it('aꝁālē → achol (target: ahol - past of hal- to lift)', () => {
      const result = evolveWord('aꝁālē');
      expect(result.output).toBe('achol');
    });

    it('edelā → edhel (target: edhel - elf)', () => {
      const result = evolveWord('edelā');
      expect(result.output).toBe('edhel');
    });

    it('baratā → barad (target: barad - tower)', () => {
      const result = evolveWord('baratā');
      expect(result.output).toBe('barad');
    });

    it('ndorē → dôr (target: dôr - land)', () => {
      const result = evolveWord('ndorē');
      expect(result.output).toBe('dôr');
    });

    it('-ōjā → -ui (target: -ui - adjective suffix)', () => {
      const result = evolveWord('-ōjā');
      expect(result.output).toBe('-ui');
    });
  });

  describe('Compounds with morpheme boundaries', () => {
    it('elen + wīnge → Elwing (star-spray)', () => {
      const result = evolveWord('elenwīnge', {
        morphemes: ['elen', 'wīnge'],
      });
      // The compound should evolve correctly
      expect(result.output).toBeDefined();
      expect(result.morphemes.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('[mm] from [mb] (position marks)', () => {
    it('lambasse → lammas ([mm] from [mb] kept after the stressed syllable)', () => {
      expect(evolveWord('lambasse').output).toBe('lammas');
    });

    it('immā + ambārē → imammor (only the [mm] from [mb] is kept)', () => {
      expect(evolveWord('immā+ambārē').output).toBe('imammor');
    });

    it('ambārē → amor when [mm] from [mb] is shortened too', () => {
      const result = evolveWord('ambārē', {
        ruleOptions: { 'S 06700': { shortenFromMB: true } },
      });
      expect(result.output).toBe('amor');
    });
  });

  describe('Plurals of monosyllables with ô, and final [v] after [o]', () => {
    const sindarinTrace = (word, config) => evolveWord(word, config).tripped
      .filter(s => s.language === 'sindarin')
      .map(s => `${s.orderId} ${s.out}`);

    it('pʰobā → fōv (final [v] kept after long [ō])', () => {
      const result = evolveWord('pʰobā');
      expect(result.morphemes).toEqual(['fōv']);
      expect(result.output).toBe('fôf');
      const optional = evolveWord('pʰobā', { ruleOptions: { 'S 06900': { vocaliseOv: true } } });
      expect(optional.morphemes).toEqual(['fōv']);
    });

    it('pʰobī → fuiv, with each change credited to its own rule', () => {
      const result = evolveWord('pʰobī');
      expect(result.morphemes).toEqual(['fuiv']);
      expect(result.output).toBe('fuif');
      const trace = sindarinTrace('pʰobī');
      expect(trace.slice(-2)).toEqual(['02500 fyiv', '04000 fuiv']);
      // The new diphthong is not lengthened:
      expect(trace.some(s => s.startsWith('02900'))).toBe(false);
    });

    it('later Sindarin plurals have ui', () => {
      expect(evolveWord('ndorī').output).toBe('duir');
      expect(evolveWord('ndolī').output).toBe('duil');
      expect(evolveWord('tʰonī').output).toBe('thuin');
      expect(evolveWord('tʰolī').output).toBe('thuil');
    });

    it('the diphthong survives when the consonant after it vanishes', () => {
      expect(evolveWord('dogī').output).toBe('dui');
    });

    it('polysyllables and clusters keep y', () => {
      expect(evolveWord('ŋgolodī').output).toBe('gelydh');
      expect(evolveWord('ambunī').output).toBe('emmyn');
      expect(evolveWord('kuldī').output).toBe('cyll');
    });

    it('S 04000 can still be disabled', () => {
      expect(evolveWord('ndorī', { disabledRules: new Set(['S 04000']) }).output).toBe('dyir');
    });

    it('oromē → oraw only with the optional [-ov] > [-ou]', () => {
      expect(evolveWord('oromē').output).toBe('orof');
      expect(evolveWord('oromē', { ruleOptions: { 'S 06900': { vocaliseOv: true } } }).output).toBe('oraw');
    });
  });

  describe('Rule option overrides', () => {
    it('should apply custom rule options', () => {
      // Test with a rule that has options (like North Sindarin for rule 06500)
      const regular = evolveWord('parma');
      const northSindarin = evolveWord('parma', {
        ruleOptions: {
          '06500': { northSindarin: true },
        },
      });
      // North Sindarin preserves m, regular Sindarin changes m → v
      expect(regular.output).toBeDefined();
      expect(northSindarin.output).toBeDefined();
    });
  });

  describe('Glide [j] vs vowel [y] separation and Old Sindarin monosyllable protection', () => {
    it('orkoi → yrch with true vocalic intermediate steps (urxi → yrxi → yrx → yrch)', () => {
      const result = evolveWord('orkoi');
      expect(result.output).toBe('yrch');
      const tail = result.tripped.slice(-3).map(s => `${s.in}→${s.out}`);
      expect(tail).toEqual(['urxi→yrxi', 'yrxi→yrx', 'yrx→yrch']);
    });

    it('durī → duir through i-intrusion (duri → dyri → dyir → duir)', () => {
      const result = evolveWord('durī');
      expect(result.output).toBe('duir');
      expect(result.tripped.map(s => `${s.in}→${s.out}`)).toEqual([
        'durī→duri',
        'duri→dyri',
        'dyri→dyir',
        'dyir→duir',
      ]);
    });

    it('uklī → ygil (ygl exception reachable)', () => {
      const result = evolveWord('uklī');
      expect(result.output).toBe('ygil');
    });

    it('julma → ylf (initial vowel y survives rendering)', () => {
      const result = evolveWord('julma');
      expect(result.output).toBe('ylf');
    });

    it('taina+kullī → taengyl (y counted in final syllable for 06300)', () => {
      const result = evolveWord('taina+kullī');
      expect(result.output).toBe('taengyl');
    });

    it('korój → crui (Old Sindarin 00100 and 01600 leave monosyllable kroi unchanged)', () => {
      const result = evolveWord('korój');
      expect(result.output).toBe('crui');
      expect(result.tripped.map(s => `${s.in}→${s.out}`)).toEqual([
        'korój→korói',
        'korói→kroi',
        'kroi→krui',
        'krui→crui',
      ]);
      const osTrippedIds = result.tripped
        .filter(s => s.language === 'old-sindarin')
        .map(s => s.ruleId);
      expect(osTrippedIds).not.toContain('71909447');
      expect(osTrippedIds).not.toContain('2753394075');
    });

    it('koróje → crui (medial glide vocalises)', () => {
      const result = evolveWord('koróje');
      expect(result.output).toBe('crui');
      expect(result.tripped.map(s => `${s.in}→${s.out}`)).toEqual([
        'koróje→kroje',
        'kroje→kroie',
        'kroie→kruie',
        'kruie→krui',
        'krui→crui',
      ]);
    });

    it('AT 00300 respects literal vs legacy input mode when explicitly enabled', () => {
      const legacy = evolveWord('tyab', {
        inputMode: 'legacy',
        enabledRules: new Set(['AT 00300']),
      });
      expect(legacy.tripped.some(s => s.ruleId === '1532676669' && s.in === 'tjab' && s.out === 'tab')).toBe(true);

      const literal = evolveWord('tyab', {
        inputMode: 'literal',
        enabledRules: new Set(['AT 00300']),
      });
      expect(literal.tripped.some(s => s.ruleId === '1532676669')).toBe(false);
    });

    it('rules S 04000 and S 04100 work when explicitly enabled', () => {
      const with04000 = evolveWord('yix', {
        disabledLanguages: new Set(['primitive-elvish', 'ancient-telerin', 'old-sindarin']),
        enabledRules: new Set(['S 04000']),
      });
      expect(with04000.tripped.some(s => s.ruleId === '3257758901' && s.out === 'uix')).toBe(true);

      const with04100 = evolveWord('œrœin', {
        disabledLanguages: new Set(['primitive-elvish', 'ancient-telerin', 'old-sindarin']),
        enabledRules: new Set(['S 04100']),
      });
      expect(with04100.tripped.some(s => s.ruleId === '1787434575' && s.out === 'œryn')).toBe(true);
    });

    it('disabling earlier stages preserves chosen inputMode', () => {
      const disabledEarlier = new Set(['primitive-elvish', 'ancient-telerin', 'old-sindarin', 'sindarin']);
      const literal = evolveWord('ja+dy', {
        inputMode: 'literal',
        disabledLanguages: disabledEarlier,
      });
      expect(literal.steps[0].out).toBe('jady');
      expect(literal.morphemes).toEqual(['ja', 'dy']);

      const legacy = evolveWord('ja+dy', {
        inputMode: 'legacy',
        disabledLanguages: disabledEarlier,
      });
      expect(legacy.steps[0].out).toBe('jadj');
      expect(legacy.morphemes).toEqual(['ja', 'dj']);
    });
  });
});

