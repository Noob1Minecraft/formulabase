import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
export const formulabaseTheme = defineTheme({
  name: 'formulabase',
  extends: neutralTheme,
  color: { accent: ['#4338ca', '#a7a1ff'], neutralStyle: 'cool' },
  localTokens: {
    '--fb-bg': ['#ffffff', '#171922'],
    '--fb-surface': ['#f6f7fb', '#1d2030'],
    '--fb-text': ['#191b29', '#f0f1f8'],
    '--fb-muted': ['#626a80', '#aeb5ca'],
    '--fb-accent': ['#4338ca', '#a7a1ff'],
    '--fb-border': ['#dce0eb', '#373c50'],
    '--fb-soft': ['#eeedff', '#292546'],
    '--fb-positive': ['#166534', '#93e5ad'],
    '--fb-negative': ['#b42336', '#ffa7b0'],
    '--fb-positive-bg': ['#edf9f1', '#193429'],
    '--fb-negative-bg': ['#fff1f2', '#3b222c'],
    '--fb-button': '#4338ca',
    '--fb-button-hover': '#3730a3',
    '--fb-on-button': '#ffffff',
    '--fb-geometry': ['#177568', '#80d5c4'],
    '--fb-physics': ['#86601d', '#ebc27c'],
    '--fb-trig': ['#8c4b97', '#daa4e5'],
  },
  components: {
    'side-nav': { base: { backgroundColor: 'var(--fb-surface)' } },
    'side-nav-item': { selected: { backgroundColor: 'var(--fb-soft)', color: 'var(--fb-accent)' } },
  },
});
