import { useGlobalLiveState } from 'velocis'; // In our PoC, everything is in 'velocis' or 'velocis/realtime'
import { VelocisIsland } from 'velocis';

import { useState, useMemo } from 'react';
import { useGlobalLiveState, useAuth, getVelocisRuntime, hashStringFNV1a, useServerAction } from 'velocis';

// Mock server action that would normally run on the Edge
const saveNoteAction = async (note: string) => {
  await new Promise(resolve => setTimeout(resolve, 800)); // Simulate latency
  if (note.toLowerCase().includes('error')) throw new Error("Validation failed at Edge");
  return { id: Math.random().toString(36).substr(2, 9), text: note };
};

export default function Dashboard() {
  const { user, login } = useAuth();
  const [presence, setPresence] = useGlobalLiveState("admin-room", { count: 1 });
  const [note, setNote] = useState("# Hello Velocis\nThis is **Wasm-parsed** markdown!");
  
  const { execute, isPending, result, error } = useServerAction(saveNoteAction);
  
  // High-performance Wasm & Zig calls
  const parsedMarkdown = useMemo(() => {
    try {
      return getVelocisRuntime().parse_markdown(note);
    } catch (e) {
      return "<p>Loading Wasm...</p>";
    }
  }, [note]);

  const noteHash = useMemo(() => {
    try {
      return hashStringFNV1a(note).toString(16);
    } catch (e) {
      return "00000000";
    }
  }, [note]);

  return (
    <div style={{ padding: '2rem', textAlign: 'center', background: '#e0f7fa', borderRadius: '12px', border: '2px solid #00acc1', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ color: '#006064' }}>Velocis Pro Dashboard</h1>
      
      {/* V-Auth Section */}
      <div style={{ padding: '1rem', background: 'white', borderRadius: '8px', margin: '1rem 0', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        {user ? (
          <p style={{ color: '#00796b', fontWeight: 'bold' }}>👤 Authenticated Passkey: {user.id}</p>
        ) : (
          <button onClick={login} style={{ padding: '8px 16px', background: '#004d40', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Login with Passkey (V-Auth)
          </button>
        )}
      </div>

      {/* Real-Time MQTT Section */}
      <div style={{ padding: '1rem', background: 'white', borderRadius: '8px', margin: '1rem 0', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <h2 style={{ fontSize: '2rem', margin: '0.5rem 0', color: '#00838f' }}>Live Users: {presence.count}</h2>
        <button 
          onClick={() => setPresence({ count: presence.count + 1 })}
          style={{ padding: '10px 20px', fontSize: '1rem', cursor: 'pointer', backgroundColor: '#00acc1', color: 'white', border: 'none', borderRadius: '6px' }}
        >
          Ping MQTT Global State
        </button>
      </div>

      {/* Wasm / Zig Core Showcase */}
      <div style={{ padding: '1rem', background: 'white', borderRadius: '8px', margin: '1rem 0', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', textAlign: 'left' }}>
        <h3 style={{ color: '#006064', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Edge-Native Text Processing</h3>
        
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <div style={{ flex: 1 }}>
            <textarea 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{ width: '100%', height: '120px', padding: '0.5rem', fontFamily: 'monospace', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <p style={{ fontSize: '0.8rem', color: '#666', fontFamily: 'monospace' }}>
              <strong>Zig FNV-1a Hash:</strong> {noteHash}
            </p>
          </div>
          
          <div 
            style={{ flex: 1, padding: '1rem', background: '#f5f5f5', borderRadius: '4px', border: '1px solid #ddd' }}
            dangerouslySetInnerHTML={{ __html: parsedMarkdown }}
          />
        </div>

        <div style={{ marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
          <button 
            onClick={() => execute(note)} 
            disabled={isPending}
            style={{ padding: '8px 16px', background: isPending ? '#ccc' : '#ef6c00', color: 'white', border: 'none', borderRadius: '4px', cursor: isPending ? 'not-allowed' : 'pointer' }}
          >
            {isPending ? 'Saving to Edge Enclave...' : 'Run Server Action'}
          </button>
          
          {result && <p style={{ color: 'green', fontSize: '0.9rem', marginTop: '0.5rem' }}>✅ Saved with Edge ID: {result.id}</p>}
          {error && <p style={{ color: 'red', fontSize: '0.9rem', marginTop: '0.5rem' }}>❌ {error.message}</p>}
        </div>
      </div>

    </div>
  );
}
