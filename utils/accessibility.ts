import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';

const WCAG_A_AND_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function scan(axe: AxeBuilder): Promise<string[]> {
  const { violations } = await axe.analyze();
  return violations.map(({ id, help, nodes }) => {
    const elements = nodes.map(({ target }) => target.join(' ')).join(', ');
    return `${id}: ${help} (${elements})`;
  });
}

// Both functions return one line per broken rule, so an empty list means no problems.

// Checks all WCAG rules of level A and AA that axe can check, except rules with a known bug.
export function findWcagProblems(page: Page, knownBugs: string[] = []): Promise<string[]> {
  return scan(new AxeBuilder({ page }).withTags(WCAG_A_AND_AA).disableRules(knownBugs));
}

export function findProblemsWithRule(page: Page, rule: string): Promise<string[]> {
  return scan(new AxeBuilder({ page }).withRules(rule));
}
