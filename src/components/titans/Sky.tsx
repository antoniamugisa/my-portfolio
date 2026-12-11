import { memo } from 'react';

/** Two banks of backlit clouds, reflected around the sun. */
export const Sky = memo(function Sky({ width, height }: { width: number; height: number }) {
  const x = width * .735;
  const y = Math.min(height - 176, height * .66);
  const r = Math.min(68, width * .146);
  return (
    <g>
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="var(--zenith)" />
          <stop offset=".45" stopColor="var(--midnight)" />
          <stop offset=".82" stopColor="var(--haze)" />
          <stop offset="1" stopColor="var(--sun)" />
        </linearGradient>
        <radialGradient id="glow">
          <stop stopColor="var(--sun)" stopOpacity=".88" />
          <stop offset=".42" stopColor="var(--glow)" stopOpacity=".48" />
          <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
        </radialGradient>
        <g id="cloud-bank">
          <path fill="var(--cloud-shadow)" d="M0 -89Q30 -96 56 -74Q86 -80 103 -61Q134 -64 142 -53Q163 -56 179 -41L231 -37L217 -33L316 -28L242 -23L123 -26L141 -20L0 -10Z"/>
          <path fill="var(--cloud-rim)" d="M0 -11L141 -21L121 -27L231 -25L315 -28L245 -22L145 -24L158 -19Z M82 -62L109 -58L137 -54L99 -54Z M64 -6L181 -13L240 -11Z M190 -16L270 -19L340 -16Z"/>
        </g>
      </defs>
      <rect width={width} height={height} fill="url(#sky)"/>
      <g fill="#fff6db" opacity="var(--stars)">
        {Array.from({length: 112}, (_,i) => (
          <circle key={i} cx={width * ((i * 73 % 113) / 113)} cy={y * ((i*i * 29 % 127) / 127)}
            r={i % 9 === 0 ? .92 : .42} opacity={.25 + i%7/10}/>
        ))}
      </g>
      <circle cx={x} cy={y} r={r*3.6} fill="url(#glow)"/>
      <circle cx={x} cy={y} r={r} fill="var(--sun)"/>
      <g opacity=".68">
        <use href="#cloud-bank" transform={`translate(${width} ${y+19}) scale(-.85 .89)`}/>
        <use href="#cloud-bank" transform={`translate(0 ${y+58}) scale(1.1 .8)`}/>
        <use href="#cloud-bank" transform={`translate(${width} ${y-66}) scale(-.54 .45)`} opacity=".38"/>
      </g>
      <path transform={`translate(${x} ${y})`} fill="var(--cloud-rim)" opacity=".77"
        d="M-175 20L-76 15L-24 18L-81 21Z M-98 12L-66 10L-51 11Z M14 31L70 26L152 29L73 31Z"/>
    </g>
  );
});
