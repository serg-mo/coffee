import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';

import { DeviceRoastProfile, IkawaClient } from '@freekawa/ikawa-home-protocol';
import { IkawaBleTransport } from '@freekawa/ikawa-home-web-bluetooth';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

type IkawaContextType = {
    isConnected: boolean;
    profile: DeviceRoastProfileHome | null;
    connect: () => Promise<void>;
    disconnect: () => Promise<void>;
    setDeviceProfile: (profile: DeviceRoastProfile) => Promise<void>;
};

const IkawaContext = createContext<IkawaContextType | null>(null);

export function IkawaProvider({ children }: { children: React.ReactNode }) {
    const client = useRef<IkawaClient | null>(null);

    const [isConnected, setIsConnected] = useState(false);
    const [profile, setProfile] = useState<DeviceRoastProfileHome | null>(null);

    useEffect(() => {
        const instance = new IkawaClient(new IkawaBleTransport());
        client.current = instance;

        instance.onDisconnect(() => {
            setIsConnected(false);
            setProfile(null);
        });

        return () => {
            instance.destroy();
            client.current = null;
        };
    }, []);

    const connect = useCallback(async () => {
        if (!client.current) return;

        setIsConnected(false);
        setProfile(null);

        try {
            const device = await client.current.requestDevice();
            const result = await client.current.connect(device);
            const response = await client.current.getProfile();

            const deviceProfile = response?.respProfileGet?.profile;

            if (!deviceProfile) throw new Error('Roaster returned no profile');

            setIsConnected(true);
            setProfile(deviceProfile);

            console.log(`Connected to ${result.deviceName}: ${deviceProfile.name}`);
        } catch (e) {
            console.error(e);
        }
    }, []);

    const disconnect = useCallback(async () => {
        try {
            await client.current?.disconnect();
        } finally {
            setProfile(null);
            setIsConnected(false);
        }
    }, []);

    const setDeviceProfile = useCallback(async (deviceProfile: DeviceRoastProfile) => {
        if (!client.current) return;
        await client.current.setProfile(deviceProfile).then(() => alert('success')).catch(console.error);
    }, []);

    return (
        <IkawaContext.Provider
            value={{
                isConnected,
                profile,
                connect,
                disconnect,
                setDeviceProfile,
            }}
        >
            {children}
        </IkawaContext.Provider>
    );
}

export default function useIkawa() {
    const context = useContext(IkawaContext);

    if (!context) {
        throw new Error('useIkawa must be used within an IkawaProvider');
    }

    return context;
}