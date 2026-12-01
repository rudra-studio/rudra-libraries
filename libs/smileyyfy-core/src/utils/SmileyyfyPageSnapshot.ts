import type SmileyyfyLanguageOption from './SmileyyfyLanguageOption';
import type SmileyyfyCanvasBlock from './SmileyyfyCanvasBlock';
import type SmileyyfyThemeStyle from './SmileyyfyThemeStyle';

interface SmileyyfyPageSnapshot {
  templateId: string;
  defaultLanguage: string;
  languages: SmileyyfyLanguageOption[];
  blocks: SmileyyfyCanvasBlock[];
  themeStyle?: SmileyyfyThemeStyle;
}

export type { SmileyyfyPageSnapshot as default };
