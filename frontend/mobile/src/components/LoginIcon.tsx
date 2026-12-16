import Svg, { Circle, Path } from 'react-native-svg';

type Props = { name: 'Google' | 'Apple' | 'eye' | 'eye-off' | 'back' };

export default function LoginIcon({ name }: Props) {
  if (name === 'Google') {
    return (
      <Svg width={19} height={19} viewBox="0 0 24 24">
        <Path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.57-5.15 3.57-8.82Z" />
        <Path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.93-2.91l-3.87-3.01c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96h-4v3.1A12 12 0 0 0 12 24Z" />
        <Path fill="#FBBC05" d="M5.28 14.27a7.25 7.25 0 0 1 0-4.54v-3.1h-4a12 12 0 0 0 0 10.74Z" />
        <Path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.79L20 3.14A11.55 11.55 0 0 0 12 0 12 12 0 0 0 1.28 6.63l4 3.1C6.23 6.88 8.88 4.77 12 4.77Z" />
      </Svg>
    );
  }

  if (name === 'Apple') {
    return (
      <Svg width={21} height={21} viewBox="0 0 24 24">
        <Path fill="#292929" d="M17.1.5c.2 2.9-2.1 5.5-4.9 5.5-.3-2.6 2.2-5.3 4.9-5.5ZM20.8 8.1c-3.9 2.5-3.3 7.5.6 9.1-.8 2.5-3.1 6.3-5.3 6.3-1.5 0-2.2-1-4.1-1-1.8 0-2.7 1-4.1 1C5.3 23.5 2 17.7 2 12.9 2 9 4.6 6.2 8 6.2c1.7 0 3.1 1.1 4.2 1.1 1 0 2.7-1.2 4.6-1.2 1.6 0 3 .7 4 2Z" />
      </Svg>
    );
  }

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
