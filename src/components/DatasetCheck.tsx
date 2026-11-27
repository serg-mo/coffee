import React from 'react';
import { FiCheckCircle, FiXCircle } from 'react-icons/fi';
import ComparisonsPair from '../types/ComparisonsPair';
import DataShapePair from '../types/DataShapePair';
import DataShapeQuad from '../types/DataShapeQuad';
import { convertQuadToPair, isQuad } from '../utils/comparisons';

function getTransitiveErrors(keys: string[], comparisons: ComparisonsPair) {
  const errors = [];

  for (let a of keys) {
    for (let b of keys) {
      for (let c of keys) {
        if (a === b || b === c || c === a) continue;

        // NOTE: diagonal answers must agree or be ignored (a vs b == b vs a)
        if (
          comparisons[a][b] === a &&
          comparisons[b][a] === a && // a > b AND b < a
          comparisons[b][c] === b &&
          comparisons[c][b] === b && // b > c AND c < b
          comparisons[a][c] !== a &&
          comparisons[c][a] !== a // a > c AND c < a
        ) {
          errors.push(`${a} > ${b} AND ${b} > ${c} BUT NOT ${a} > ${c}`);
        }
      }
    }
  }

  return errors;
}

export default function DatasetCheck({ dataset }: DataShapePair | DataShapeQuad) {
  const keys = Object.keys(dataset.names); // a, b, c, d, e

  const comparisons = isQuad(dataset)
    ? convertQuadToPair(dataset.comparisons)
    : dataset.comparisons;

  const errors = getTransitiveErrors(keys, comparisons);

  return (
    <div className="flex items-center justify-center h-full">
      <div className="cursor-pointer" onClick={() => console.log(errors)}>
        {errors.length === 0 ? (
          <FiCheckCircle title="Transitively Complete" />
        ) : (
          <FiXCircle title="Not Transitively Complete" />
        )}
      </div>
    </div>
  );
}
