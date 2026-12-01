import type StarterPresetType from './StarterPresetType';

export default function getPresetTemplateId(preset: StarterPresetType): string {
  switch (preset) {
    case 'invitation':
      return 'tpl_kanchipuram_silk';
    case 'birthday':
      return 'tpl_mint_confetti';
    case 'anniversary':
      return 'tpl_champagne_noir';
    case 'baby_shower':
      return 'tpl_pastel_baby';
    case 'engagement':
      return 'tpl_watercolor_bloom';
    case 'housewarming':
      return 'tpl_terracotta_warmth';
    default:
      return 'tpl_blush_hearts';
  }
}
