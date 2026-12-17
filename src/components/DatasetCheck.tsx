import React from 'react';
import { FiCheckCircle, FiXCircle } from 'react-icons/fi';
import ComparisonsPair from '../types/ComparisonsPair';
import type { ComparisonsKey } from '../types/ComparisonsPair';
import DataShapePair from '../types/DataShapePair';
import DataShapeQuad from '../types/DataShapeQuad';
import ComparisonsQuad from '../types/ComparisonsQuad';
import { convertQuadToPair, isQuad } from '../utils/comparisons';

function getTransitiveErrors(keys: ComparisonsKey[], comparisons: ComparisonsPair) {
  const errors: string[] = [];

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

export default function DatasetCheck({ dataset }: { dataset: DataShapePair | DataShapeQuad }) {
  const keys = Object.keys(dataset.names) as ComparisonsKey[]; // a, b, c, d, e

  const comparisons = isQuad(dataset)
    ? convertQuadToPair(dataset.comparisons as ComparisonsQuad)
    : (dataset.comparisons as ComparisonsPair);
  const errors = getTransitiveErrors(keys, comparisons);

  return (
    <div className="flex items-center justify-center">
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
