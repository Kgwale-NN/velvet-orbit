import { Image, type ImageSourcePropType } from 'react-native';

// A square placeholder keeps the menu usable if a photo is missing.
export function photoRatio(source: ImageSourcePropType) {
  const photo = Image.resolveAssetSource(source);
  return photo?.width && photo.height ? photo.width / photo.height : 1;
}
