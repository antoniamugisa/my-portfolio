import { memo } from 'react';

const Watchtower = () => (
  <g fill="var(--stone)" stroke="var(--mortar)" strokeWidth=".8">
    <path d="M-14 0V-72H14V0Z"/>
    <path d="M4 0V-72H14V0Z" fill="var(--mortar)" opacity=".45"/>
    <path d="M-17 -72V-79H17V-72ZM-13 -79V-92H13V-79Z"/>
    <path d="M-17 -92L0 -112L17 -92Z" fill="var(--roof)"/>
    <path d="M0 -112L17 -92H4Z" fill="var(--timber)" opacity=".6"/>
    <path d="M0 -111V-128"/>
    <path d="M0 -127q7 -2 17 2l-5 2 4 4q-10 -4 -16 -1Z" fill="var(--aot-scarf)" stroke="none"/>
    <path d="M-9 -80v-8h3v8M-2 -80v-8h3v8M5 -80v-8h3v8M-6 -54v-9h2v9" fill="var(--mortar)"/>
  </g>
);

export const Landscape = memo(function Landscape({ width }: { width: number }) {
  return (
    <>
      <defs>
        <linearGradient id="town-haze" x2="0" y2="1">
          <stop stopColor="var(--ridge)" stopOpacity="0"/>
          <stop offset="1" stopColor="var(--ridge)" stopOpacity=".65"/>
        </linearGradient>
        <pattern id="ridge" width="590" height="150" patternUnits="userSpaceOnUse" y="-150">
          <path fill="var(--ridge)" opacity=".44" d="M0 51L48 33 61 37 104 15 117 22 124 21 179 47 204 41 222 45 266 23 300 38 310 36 369 65 448 22 468 28 500 12 548 41 560 36 590 51V150H0Z"/>
          <path fill="var(--ridge)" opacity=".66" d="M0 66L62 45 79 48 111 35 145 56 169 51 225 72 299 43 319 50 346 42 411 60 468 41 501 48 532 35 590 66V150H0Z"/>
        </pattern>
        <pattern id="rampart" width="76" height="75" patternUnits="userSpaceOnUse" y="-75">
          <rect width="76" height="75" fill="var(--stone)"/>
          <path d="M0 75V11H76V75H68V38C68 3 8 3 8 38V75Z" fill="var(--mortar)" opacity=".43"/>
          <path d="M0 4H76M0 9H76M0 19H14M44 27h12m-6 0v5h11M16 49h13m-8 -6v6M36 13v5H25" stroke="var(--mortar)" strokeWidth=".8" fill="none"/>
          <path d="M0 0H76M3 16V70M9 39Q10 19 32 15" fill="none" stroke="var(--shine)" strokeWidth="2"/>
        </pattern>
      </defs>
      <rect width={width} y="-200" height="200" fill="url(#town-haze)"/>
      <circle cx={width*.69} cy="-121" r="32" fill="var(--sun)"/>
      <rect width={width} y="-150" height="150" fill="url(#ridge)"/>
      <rect width={width} y="-75" height="75" fill="url(#rampart)"/>
      {Array.from({length: Math.ceil(width/456)}, (_, i) =>
        <g key={i} transform={`translate(${152 + i*456} 0)`}><Watchtower/></g>
      )}
    </>
  );
});

export function Flock({ width, time }: { width: number; time: number }) {
  const x = (width * .36 + time * 23) % (width + 110) - 55;
  return (
    <g transform={`translate(${x} ${-153 + 8*Math.sin(time*.7)})`} fill="none" stroke="var(--timber)" strokeLinecap="round">
      {[0, 1, 2, 3, 4].map(i => {
        const wing = Math.sin(time * 5 + i * 1.7) * 2.6;
        return <path key={i} transform={`translate(${-i*10} ${[0,-5,6,-10,2][i]}) scale(${1-i*.09})`}
          d={`M-5 ${wing}Q-2 ${wing-1} 0 1Q2 ${wing-1} 5 ${wing}`}/>;
      })}
    </g>
  );
}
