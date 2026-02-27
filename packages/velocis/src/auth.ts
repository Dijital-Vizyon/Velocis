import { useState } from 'react';

/**
 * Velocis V-Auth (Biometric-First)
 * Passwordless authentication is the default in the 2026 web.
 */
export async function authenticateWithPasskey() {
  if (!window.PublicKeyCredential) {
    throw new Error("Biometric authentication not supported in this browser.");
  }

  // In a real framework, this would call the Velocis Edge Auth API
  console.log("🚀 Starting V-Auth WebAuthn flow...");
  
  // Use a cryptographically secure ID generation
  const id = "user_" + crypto.randomUUID().split("-")[0];

  return {
    id,
    status: "authenticated",
    method: "passkey",
    timestamp: Date.now()
  };
}

export function useAuth() {
  const [user, setUser] = useState<{ id: string } | null>(null);

  const login = async () => {
    const userData = await authenticateWithPasskey();
    setUser({ id: userData.id });
  };

  return { user, login };
}
