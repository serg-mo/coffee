import React from 'react';
import { literalEval } from 'py-ast';
import AlogShape from '../types/AlogShape';
import { GrDocumentPerformance } from 'react-icons/gr';

// https://vacbrewcoffee.com/cdn/shop/articles/when-describing-your-roast-levels-what-convention-do-you-use-v0-uvdj4yir2sce1_jpeg_47f63c37-2703-4ff4-aebf-6de994fc7139.webp?v=1777953277
function formatRoastLevel(whole_color: number, ground_color: number, system = 'common') {
  // NOTE: must be desc, minTemp => [common, SCA] roast level name
  const TEMP_CUTOFFS = {
    95: ['Very Light', 'Light'],
    85: ['Light', 'Cinnamon'],
    75: ['Moderately Light', 'Medium'],
    65: ['Light Medium', 'High'],
    55: ['Medium', 'City'], // goal
    45: ['Moderately Dark', 'Full City'],
    35: ['Dark', 'French'],
    25: ['Very Dark', 'Italian'],
  };

  whole_color = Math.round(whole_color);
  ground_color = Math.round(ground_color);

  const avgColor = ground_color ? Math.round((whole_color + ground_color) / 2) : whole_color;

  // NOTE: must be sorted desc
  const keys = Object.keys(TEMP_CUTOFFS)
    .map(Number)
    .sort((a, b) => b - a);

  const key = keys.find((cutoff) => avgColor >= cutoff);
  // console.log({ avgColor, key })

  if (key === undefined) return undefined;

  const [common, sca] = TEMP_CUTOFFS[key];
  return [
    ground_color ? `${whole_color}/${ground_color}` : whole_color,
    system === 'common' ? common : sca,
  ].join(' ');
}

function RoastCard({ roast }: { roast: AlogShape }) {
  const { ambientTemp, ambient_humidity, ambient_pressure, whole_color, ground_color } = roast;
  // console.log(roast)

  const items = [
    ['Temp', `${ambientTemp}C`],
    ['Humidity', `${ambient_humidity}%`],
    ['Pressure', `${ambient_pressure}hPa`],
  ];

  return (
    <div className="flex items-center justify-between gap-4 text-xs font-semibold border border-gray-200 rounded-lg p-1 px-2 m-auto">
      <div className="flex gap-4">
        {items.map(([label, value]) => (
          <div key={label}>
            <div className="text-gray-500 text-center">{label}</div>
            <div className="text-gray-800">{value}</div>
          </div>
        ))}
      </div>

      <div className="border-l border-gray-200 pl-4">
        <div className="text-gray-500 text-center">Roast Level</div>
        <div className="text-gray-800">{formatRoastLevel(whole_color, ground_color)}</div>
      </div>
    </div>
  );
}

function RoastButton({ setRoast }: { setRoast: (roast: AlogShape) => void }) {
  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setRoast(literalEval(reader.result as string) as AlogShape);
    };
    reader.readAsText(file);
  };

  return (
    <button
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      }}
      className="rounded-lg border border-gray-300 bg-gray-50 p-2 flex justify-center text-gray-500 text-xl"
    >
      <label className="cursor-pointer">
        <GrDocumentPerformance />
        <input
          type="file"
          accept=".alog"
          className="hidden"
          onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
        />
      </label>
    </button>
  );
}

export default function RoasterLog({
  roast,
  setRoast,
}: {
  roast: AlogShape | null;
  setRoast: (roast: AlogShape) => void;
}) {
  return roast ? <RoastCard roast={roast} /> : <RoastButton setRoast={setRoast} />;
}
