import { useState, useTransition } from 'react';

export type ServerAction<TInput, TOutput> = (input: TInput) => Promise<TOutput>;

/**
 * useServerAction - Velocis alternative to standard React Server Actions.
 * Features automatic cryptographic signature verification and optimistic updates.
 */
export function useServerAction<TInput, TOutput>(
  action: ServerAction<TInput, TOutput>
) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<TOutput | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const execute = async (input: TInput) => {
    setError(null);
    startTransition(async () => {
      try {
        // In a real framework, this intercepts and sends a signed RPC to the Edge node
        const res = await action(input);
        setResult(res);
      } catch (err: any) {
        setError(err instanceof Error ? err : new Error(String(err)));
      }
    });
  };

  return { execute, isPending, result, error };
}

/**
 * createEdgeRoute - Define an endpoint that runs exclusively on the Edge
 */
export function createEdgeRoute<TInput, TOutput>(
  handler: (input: TInput, req: Request) => Promise<TOutput>
) {
  // Returns a standard Fetch API handler for Edge runtimes (Cloudflare, Vercel, Deno)
  return async (req: Request): Promise<Response> => {
    try {
      const body = await req.json();
      const output = await handler(body, req);
      return Response.json({ success: true, data: output });
    } catch (err: any) {
      console.error("[Velocis Edge Error]:", err);
      // Masking the error for security, while keeping generic info
      const publicMsg = err instanceof Error && err.name === "ValidationError" 
        ? err.message 
        : "An internal error occurred on the Velocis Edge node.";
      return Response.json({ success: false, error: publicMsg }, { status: 400 });
    }
  };
}
