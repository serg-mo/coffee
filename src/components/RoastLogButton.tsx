import React from 'react';
import { literalEval } from 'py-ast';
import AlogShape from '../types/AlogShape';
import { GrDocumentPerformance } from 'react-icons/gr';

export default function RoastLogButton({ setRoast }: { setRoast: (roast: AlogShape) => void }) {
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
      className="rounded-lg border border-gray-300 bg-gray-50 p-2 cursor-pointer"
    >
      <label className="cursor-pointer">
        <GrDocumentPerformance />
        <input
          type="file"
          accept=".alog"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </label>
    </button>
  );
}
