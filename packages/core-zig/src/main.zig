const std = @import("std");

/// The Velocis Zero-Trust Sanitizer (Zig Implementation)
/// Performs basic HTML entity escaping for security.
export fn velocis_sanitize_zig(input_ptr: [*]const u8, input_len: usize, output_ptr: [*]u8) usize {
    const input = input_ptr[0..input_len];
    var output_idx: usize = 0;

    for (input) |char| {
        switch (char) {
            '<' => {
                output_ptr[output_idx] = '&';
                output_ptr[output_idx + 1] = 'l';
                output_ptr[output_idx + 2] = 't';
                output_ptr[output_idx + 3] = ';';
                output_idx += 4;
            },
            '>' => {
                output_ptr[output_idx] = '&';
                output_ptr[output_idx + 1] = 'g';
                output_ptr[output_idx + 2] = 't';
                output_ptr[output_idx + 3] = ';';
                output_idx += 4;
            },
            '&' => {
                output_ptr[output_idx] = '&';
                output_ptr[output_idx + 1] = 'a';
                output_ptr[output_idx + 2] = 'm';
                output_ptr[output_idx + 3] = 'p';
                output_ptr[output_idx + 4] = ';';
                output_idx += 5;
            },
            else => {
                output_ptr[output_idx] = char;
                output_idx += 1;
            },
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
