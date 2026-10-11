// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StudyModule } from '../../../../src/types/study';
import { GradeSensitivityPanel } from '../../../../src/components/forecast/GradeSensitivityPanel';

let root: Root;
let container: HTMLDivElement;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe('Notensensitivität auswählen', () => {
  it('aktualisiert die Tabelle beim Wechsel von 6 auf 18 ECTS und behandelt entfernte Auswahlen', async () => {
    const actual: StudyModule = {
      id: 'actual',
      name: 'Test',
      ects: 6,
      grade: 2,
      category: 'compulsory',
      status: 'passed',
      grading: 'graded',
    };
    const future: StudyModule = { ...actual, id: 'future', grade: undefined, status: 'planned' };
    const modules = [actual, future, { ...future, id: 'project', name: 'Testprojekt', ects: 18 }];
    await act(async () => root.render(<GradeSensitivityPanel modules={modules} />));
    expect(container.querySelector('tbody tr')?.textContent).toContain('1,50');
    const select = container.querySelector('select')!;
    await act(async () => {
      select.value = 'project';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(container.querySelector('tbody tr')?.textContent).toContain('1,25');
    await act(async () => root.render(<GradeSensitivityPanel modules={[actual, future]} />));
    expect(select.value).toBe('future');
    expect(container.querySelector('tbody tr')?.textContent).toContain('1,50');
  });
  it('zeigt einen leeren Zustand ohne offene benotete Leistungen', async () => {
    await act(async () => root.render(<GradeSensitivityPanel modules={[]} />));
    expect(container.textContent).toContain('Keine offenen benoteten Leistungen');
    expect(container.querySelector('select')).toBeNull();
  });
});
