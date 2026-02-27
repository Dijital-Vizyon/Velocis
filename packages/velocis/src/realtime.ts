import { useState, useEffect } from 'react';

// Mocking the MQTT-based streaming layer mentioned in README
// In a real framework, this would connect to the Velocis Edge via WebSockets/MQTT
class VelocisStream {
  private static instance: VelocisStream;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();

  static getInstance() {
    if (!this.instance) this.instance = new VelocisStream();
    return this.instance;
  }

  subscribe(room: string, callback: (data: any) => void) {
    if (!this.listeners.has(room)) this.listeners.set(room, new Set());
    this.listeners.get(room)!.add(callback);
    return () => this.listeners.get(room)!.delete(callback);
  }

  publish(room: string, data: any) {
    // In a real scenario, this would send a message to the edge node
    this.listeners.get(room)?.forEach(cb => cb(data));
  }
}

export function useGlobalLiveState<T>(room: string, initialValue: T): [T, (val: T) => void] {
  const [state, setState] = useState<T>(initialValue);
  const stream = VelocisStream.getInstance();

  useEffect(() => {
    return stream.subscribe(room, (data) => {
      setState(data);
    });
  }, [room]);

  const setGlobalState = (newValue: T) => {
    stream.publish(room, newValue);
  };

  return [state, setGlobalState];
}
