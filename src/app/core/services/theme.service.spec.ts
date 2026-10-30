import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const THEME_KEY = 'toolhub_theme_mode';
  let savedTheme: string | null;

  beforeEach(() => {
    savedTheme = localStorage.getItem(THEME_KEY);
    localStorage.removeItem(THEME_KEY);
  });

  afterEach(() => {
    if (savedTheme) {
      localStorage.setItem(THEME_KEY, savedTheme);
    } else {
      localStorage.removeItem(THEME_KEY);
    }
  });

  it('follows the system theme without saving a choice', () => {
    const service = new ThemeService();
    const systemIsDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    expect(service.isDark()).toBe(systemIsDark);
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });

  it('restores a saved theme', () => {
    localStorage.setItem(THEME_KEY, 'light');
    expect(new ThemeService().currentTheme()).toBe('light');
  });

  it('saves the theme once the user picks one', () => {
    const service = new ThemeService();
    service.setTheme('light');
    service.toggleTheme();

    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(document.documentElement.classList.contains('theme-dark')).toBeTrue();
    expect(document.documentElement.classList.contains('theme-light')).toBeFalse();
  });
});
