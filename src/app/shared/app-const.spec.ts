import { AppConst } from './app-const';

describe('AppConst', () => {
  const names = (query: string) => AppConst.searchTools(query).map(tool => tool.name);

  it('gives every tool a unique link', () => {
    const links = AppConst.getAllTools().map(tool => tool.routerLink);
    expect(new Set(links).size).toBe(links.length);
  });

  it('files every tool under its own group', () => {
    for (const group of AppConst.appMenu) {
      for (const tool of group.items) {
        expect(tool.category).withContext(tool.name).toBe(group.name);
      }
    }
  });

  it('returns every tool for an empty search', () => {
    expect(names('   ').length).toBe(AppConst.getAllTools().length);
  });

  it('lists tools whose name matches ahead of keyword matches', () => {
    expect(names('date')[0]).toBe('Date Calculator');
    expect(names('date')).toContain('Timestamp Converter');
  });

  it('finds tools by keyword, ignoring case', () => {
    expect(names('EPOCH')).toContain('Timestamp Converter');
  });

  it('returns nothing when no tool matches', () => {
    expect(names('zzzzzz')).toEqual([]);
  });
});
