import React from 'react';
import { TiPrinter } from 'react-icons/ti';
import { FaDesktop } from "react-icons/fa";

export default function PrintToggle({ isPrint, setIsPrint }: { isPrint: boolean, setIsPrint: (v: boolean) => void }) {
    return (
        <div className="print:hidden">
            <button
                onClick={() => setIsPrint(!isPrint)}
                className="p-1 text-gray-400 hover:text-gray-600 print:hidden"
            >
                {isPrint ? <FaDesktop size={18} /> : <TiPrinter size={18} />}
            </button>
        </div>
    );
}
