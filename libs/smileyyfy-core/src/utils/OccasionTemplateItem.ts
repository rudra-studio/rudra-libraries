interface OccasionTemplateItem {
  id: string | number;
  templateKey?: string;
  template_key?: string;
  title: string;
  category: string;
  emoji: string;
  description: string;
  tags?: string[];
  routeHint?: string;
  route_hint?: string;
  starterPreset?: string;
  starter_preset?: string;
  sortOrder?: number;
  sort_order?: number;
}

export type { OccasionTemplateItem as default };
