import React, { useEffect } from 'react';
import { useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import useIkawa from '../contexts/IkawaContext';
import { FaPlug, FaUnlink } from 'react-icons/fa';

export default function RoasterLink() {
  const { isConnected, profile, connect, disconnect } = useIkawa();
  const { setProfiles } = useRoasterProfiles();

  useEffect(() => {
    if (!profile) return;

    // append, but only if not already there
    setProfiles((prev) =>
      prev.some((item) => item.id === profile.id)
        ? prev
        : [...prev, { ...profile, name: 'Device Profile' }],
    );
  }, [profile]);

  if (!navigator.bluetooth) return;

  return (
    <button
      onClick={isConnected ? disconnect : connect}
      className="rounded-lg border border-gray-300 bg-gray-50 p-2 flex justify-center text-gray-500 text-xl cursor-pointer"
    >
      {isConnected ? <FaUnlink /> : <FaPlug />}
    </button>
  );
}
