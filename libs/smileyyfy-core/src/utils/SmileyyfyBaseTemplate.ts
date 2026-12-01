import type FloatingStyleType from './FloatingStyleType';
import type SurfaceKeyType from './SurfaceKeyType';
import type TemplateCategoryType from './TemplateCategoryType';

interface SmileyyfyBaseTemplate {
  id: string;
  name: string;
  badge: string;
  category?: TemplateCategoryType;
  floatingStyle: FloatingStyleType;
  surfaceKey: SurfaceKeyType;
  defaultAccent?: string;
  description: string;
}

export type { SmileyyfyBaseTemplate as default };
