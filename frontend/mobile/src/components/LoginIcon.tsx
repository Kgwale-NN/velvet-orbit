import Svg, { Circle, Path } from 'react-native-svg';

type Props = { name: 'eye' | 'eye-off' | 'back' };

export default function LoginIcon({ name }: Props) {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="#717171" strokeWidth={1.8}>
      {name === 'back' ? <Path d="M15 4 7 12l8 8" /> : (
        <>
          <Path d="M2 12C6 3 18 3 22 12 18 21 6 21 2 12Z" />
          <Circle cx={12} cy={12} r={3} />
          {name === 'eye-off' && <Path d="M3 3 21 21" />}
        </>
      )}
    </Svg>
  );
}
