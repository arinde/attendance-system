// __tests__/unit/utils.test.ts
import { cn } from '@/lib/utils';
import { describe, it, expect } from '@jest/globals';

describe('cn — className utility', () => {
  // ─── Basic merging ───────────────────────────────────────────────────────────

  describe('basic class merging', () => {
    it('returns a single class unchanged', () => {
      expect(cn('flex')).toBe('flex');
    });

    it('joins multiple classes into one string', () => {
      expect(cn('flex', 'items-center', 'gap-4')).toBe('flex items-center gap-4');
    });

    it('returns an empty string when called with no arguments', () => {
      expect(cn()).toBe('');
    });

    it('ignores falsy values — false, null, undefined, 0', () => {
      expect(cn('flex', false, null, undefined, 0 as never)).toBe('flex');
    });

    it('ignores empty strings', () => {
      expect(cn('flex', '', 'gap-2')).toBe('flex gap-2');
    });
  });

  // ─── Tailwind conflict resolution ────────────────────────────────────────────

  describe('tailwind conflict resolution (twMerge)', () => {
    it('resolves conflicting padding classes — last one wins', () => {
      expect(cn('p-4', 'p-8')).toBe('p-8');
    });

    it('resolves conflicting margin classes', () => {
      expect(cn('m-2', 'm-6')).toBe('m-6');
    });

    it('resolves conflicting text colour classes', () => {
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    });

    it('resolves conflicting background colour classes', () => {
      expect(cn('bg-red-500', 'bg-green-200')).toBe('bg-green-200');
    });

    it('resolves conflicting font-weight classes', () => {
      expect(cn('font-bold', 'font-light')).toBe('font-light');
    });

    it('keeps non-conflicting classes from both arguments', () => {
      expect(cn('flex p-4', 'gap-2')).toBe('flex p-4 gap-2');
    });

    it('resolves axis-specific padding — px overrides p on x-axis', () => {
      expect(cn('p-4', 'px-6')).toBe('p-4 px-6');
    });
  });

  // ─── Conditional classes (clsx) ──────────────────────────────────────────────

  describe('conditional classes (clsx)', () => {
    it('includes class when condition is true', () => {
      expect(cn('base', true && 'active')).toBe('base active');
    });

    it('excludes class when condition is false', () => {
      expect(cn('base', false && 'active')).toBe('base');
    });

    it('handles ternary conditions', () => {
      const isActive = true;
      expect(cn('btn', isActive ? 'btn-active' : 'btn-inactive')).toBe('btn btn-active');
    });

    it('handles object syntax — includes keys with truthy values', () => {
      expect(cn({ flex: true, hidden: false, 'items-center': true })).toBe('flex items-center');
    });

    it('handles array syntax', () => {
      expect(cn(['flex', 'gap-2'])).toBe('flex gap-2');
    });

    it('handles nested arrays', () => {
      expect(cn(['flex', ['items-center', 'gap-2']])).toBe('flex items-center gap-2');
    });

    it('handles mixed — string, object, and array together', () => {
      expect(cn('base', { active: true, disabled: false }, ['rounded', 'p-2'])).toBe(
        'base active rounded p-2',
      );
    });
  });

  // ─── Real-world component patterns ───────────────────────────────────────────

  describe('real-world component patterns', () => {
    it('merges base and variant classes for a button component', () => {
      const base = 'inline-flex items-center rounded-md font-medium';
      const variant = 'bg-indigo-600 text-white hover:bg-indigo-700';
      expect(cn(base, variant)).toBe(
        'inline-flex items-center rounded-md font-medium bg-indigo-600 text-white hover:bg-indigo-700',
      );
    });

    it('allows consumer to override variant colour', () => {
      const base = 'bg-indigo-600 text-white';
      const override = 'bg-red-500';
      expect(cn(base, override)).toBe('text-white bg-red-500');
    });

    it('handles disabled state overriding active styles', () => {
      const isDisabled = true;
      expect(cn('bg-indigo-600', isDisabled && 'bg-gray-300 cursor-not-allowed')).toBe(
        'bg-gray-300 cursor-not-allowed',
      );
    });

    it('handles responsive and state variants without stripping them', () => {
      expect(cn('p-2', 'md:p-4', 'hover:bg-gray-100')).toBe('p-2 md:p-4 hover:bg-gray-100');
    });
  });
});
