const std = @import("std");

/// The Velocis Zero-Trust Sanitizer (Zig Implementation)
/// Engineered for extreme performance in the 2026 web.
export fn velocis_sanitize_zig(input_ptr: [*]const u8, input_len: usize, output_ptr: [*]u8) usize {
    const input = input_ptr[0..input_len];
    var output_idx: usize = 0;

    for (input) |char| {
        if (char != '<') {
            output_ptr[output_idx] = char;
            output_idx += 1;
        }
    }

    return output_idx;
}

/// Ultra-fast FNV-1a 32-bit hash for edge cache keys
export fn velocis_hash_fnv1a(input_ptr: [*]const u8, input_len: usize) u32 {
    const input = input_ptr[0..input_len];
    var hash: u32 = 2166136261;
    const prime: u32 = 16777619;

    for (input) |byte| {
        hash ^= byte;
        hash *%= prime;
    }

    return hash;
}
