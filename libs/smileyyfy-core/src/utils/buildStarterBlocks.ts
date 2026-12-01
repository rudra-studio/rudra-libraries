import type StarterPresetType from './StarterPresetType';
import type SmileyyfyWidgetDefinition from './SmileyyfyWidgetDefinition';
import type SmileyyfyCanvasBlock from './SmileyyfyCanvasBlock';

export default function buildStarterBlocks(
  preset: StarterPresetType,
  registry: SmileyyfyWidgetDefinition[]
): SmileyyfyCanvasBlock[] {
  const types =
    preset === 'invitation'
      ? ['hero_header', 'cartoon_scene_anim', 'event_details', 'countdown_timer', 'youtube_audio', 'rsvp_card']
      : preset === 'birthday'
      ? ['hero_header', 'cartoon_scene_anim', 'event_details', 'countdown_timer', 'dress_code_card', 'rsvp_card']
      : preset === 'anniversary'
      ? ['hero_header', 'milestone_timeline', 'photo_polaroids', 'countdown_timer', 'youtube_audio', 'rsvp_card']
      : preset === 'baby_shower'
      ? ['text_banner', 'cartoon_scene_anim', 'event_details', 'countdown_timer', 'dress_code_card', 'rsvp_card']
      : preset === 'engagement'
      ? ['hero_header', 'cartoon_scene_anim', 'milestone_timeline', 'event_details', 'rsvp_card']
      : preset === 'housewarming'
      ? ['hero_header', 'story_paragraph', 'event_details', 'countdown_timer', 'dress_code_card', 'rsvp_card']
      : ['love_letter', 'cartoon_scene_anim', 'photo_polaroids', 'flying_proposal', 'youtube_audio'];

  return types
    .map((t, idx) => {
      const def = registry.find((w) => w.type === t);
      if (!def) return null;
      const clonedTranslations: Record<string, Record<string, string>> = {};
      if (def.defaultTranslations) {
        Object.keys(def.defaultTranslations).forEach((lang) => {
          clonedTranslations[lang] = { ...def.defaultTranslations![lang] };
        });
      }
      const data: Record<string, string | boolean> = { ...def.defaultData };

      if (preset === 'invitation' && t === 'cartoon_scene_anim') {
        data.scene = 'cartoon_mandap';
        data.caption = 'Two Souls, One Auspicious Beginning 🌺';
      } else if (preset === 'proposal' && t === 'cartoon_scene_anim') {
        data.scene = 'cartoon_proposal';
        data.caption = 'A Little Question From My Heart 💍';
      } else if (preset === 'baby_shower' && t === 'cartoon_scene_anim') {
        data.scene = 'cartoon_baby';
        data.caption = 'Tiny Feet, Endless Smiles Ahead! 🍼✨';
      } else if (preset === 'birthday') {
        if (t === 'hero_header') {
          data.badge = 'BIRTHDAY BASH';
          data.names = 'Riya Turns 25! 🎂';
          data.subtitle = 'Music, cake, and midnight memories — come celebrate with us!';
          clonedTranslations.ta = {
            badge: 'பிறந்தநாள் கொண்டாட்டம்',
            names: 'ரியாவின் 25வது பிறந்தநாள்! 🎂',
            subtitle: 'இசை, கேக் மற்றும் இனிய நினைவுகளுடன் கொண்டாட அன்புடன் அழைக்கிறோம்!',
          };
        } else if (t === 'cartoon_scene_anim') {
          data.scene = 'cartoon_birthday';
          data.caption = 'Make a Wish & Let’s Party! 🎈';
        } else if (t === 'dress_code_card') {
          data.dressCode = 'Bright & Cheerful Party Chic';
          data.note = 'Doors open at 7:30 PM — rooftop cake cutting at 9:00 PM.';
        }
      } else if (preset === 'anniversary') {
        if (t === 'hero_header') {
          data.badge = 'SILVER ANNIVERSARY GALA';
          data.names = 'Karthik & Ananya';
          data.subtitle = 'Celebrating 10 wonderful years of love, laughter & family';
          clonedTranslations.ta = {
            badge: 'திருமண நாள் விழா',
            names: 'கார்த்திக் & அனன்யா',
            subtitle: '10 ஆண்டுகால அன்பையும் மகிழ்ச்சியையும் குடும்பத்தாருடன் கொண்டாடுகிறோம்',
          };
        }
      } else if (preset === 'engagement') {
        if (t === 'hero_header') {
          data.badge = 'ENGAGEMENT CEREMONY';
          data.names = 'Vikram & Diya';
          data.subtitle = 'Join us as we exchange rings and celebrate love!';
          clonedTranslations.ta = {
            badge: 'நிச்சயதார்த்த விழா',
            names: 'விக்ரம் & தியா',
            subtitle: 'எங்கள் நிச்சயதார்த்த விழாவில் கலந்துகொண்டு வாழ்த்துங்கள்!',
          };
        } else if (t === 'cartoon_scene_anim') {
          data.scene = 'cartoon_couple';
          data.caption = 'She Said Yes — Ring Ceremony Time! 💍';
        }
      } else if (preset === 'housewarming') {
        if (t === 'hero_header') {
          data.badge = 'HOUSEWARMING INVITATION';
          data.names = 'Welcome to Our New Home 🏡';
          data.subtitle = 'With gratitude and joy, we invite you to bless our new beginning';
          clonedTranslations.ta = {
            badge: 'புதுமனை புகுவிழா',
            names: 'எங்கள் புதிய இல்லத்திற்கு அன்புடன் வரவேற்கிறோம் 🏡',
            subtitle: 'உங்கள் ஆசிகளுடன் எங்கள் புதிய பயணத்தைத் தொடங்குகிறோம்',
          };
        } else if (t === 'story_paragraph') {
          data.title = 'A Warm Welcome';
          data.body = 'After months of dreaming and building, our doors are finally open. Join us for traditional pooja, lunch, and laughter.';
        } else if (t === 'dress_code_card') {
          data.dressCode = 'Traditional Festive Wear';
          data.note = 'Morning pooja begins at 9:00 AM followed by celebratory lunch.';
        }
      }

      return {
        id: `blk_${t}_${idx + 1}`,
        type: def.type,
        data,
        translations: clonedTranslations,
      };
    })
    .filter((b): b is SmileyyfyCanvasBlock => Boolean(b));
}
