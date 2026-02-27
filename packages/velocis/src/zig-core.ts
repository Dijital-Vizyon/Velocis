let zigInstance: WebAssembly.Instance | null = null;

export async function initZigCore(wasmUrl: string) {
  if (zigInstance) return;
  const response = await fetch(wasmUrl);
  const buffer = await response.arrayBuffer();
  
  // We provide a simple environment for our freestanding Zig module
  const module = await WebAssembly.instantiate(buffer, {
    env: {
      memory: new WebAssembly.Memory({ initial: 256, maximum: 256 })
    }
  });
  
  zigInstance = module.instance;
  console.log("🚀 Velocis Zig Core Initialized (FNV-1a, Sanitizer)");
}

export function hashStringFNV1a(str: string): number {
  if (!zigInstance) throw new Error("Velocis Zig Core not initialized. Call initZigCore first.");
  
  const { memory, velocis_hash_fnv1a } = zigInstance.exports as any;
  
  const encoder = new TextEncoder();
  const bytes = encoder.encode(str);
  
  // Write to Wasm memory at offset 0 (simplified for PoC)
  const memArray = new Uint8Array(memory.buffer);
  memArray.set(bytes, 0);
  
  return velocis_hash_fnv1a(0, bytes.length);
}
