//! Fast file integrity hashing (FNV-1a 64-bit, zero external deps) and language auditing.

use std::fs;
use std::path::Path;

/// Compute a deterministic 64-bit FNV-1a digest for fast local asset fingerprinting.
pub fn fingerprint_bytes(data: &[u8]) -> u64 {
    let mut hash: u64 = 0xcbf29ce484222325;
    for byte in data {
        hash ^= u64::from(*byte);
        hash = hash.wrapping_mul(0x100000001b3);
    }
    hash
}

/// Compute fingerprint of a file on disk.
pub fn fingerprint_file(path: &Path) -> std::io::Result<String> {
    let bytes = fs::read(path)?;
    Ok(format!("{:016x}", fingerprint_bytes(&bytes)))
}

/// Detect whether text contains Turkish-specific letters outside English-US.
pub fn has_turkish_chars(text: &str) -> bool {
    text.chars()
        .any(|c| matches!(c, 'ğ' | 'Ğ' | 'ş' | 'Ş' | 'ı' | 'İ'))
}

/// Detect common Portuguese keywords that should live in i18n instead of source code.
pub fn has_portuguese_keywords(text: &str) -> bool {
    let lower = text.to_lowercase();
    const WORDS: &[&str] = &[
        "não", "você", "cenas", "capítulo", "personagens", "produção", "direção",
    ];
    WORDS.iter().any(|w| lower.contains(w))
}
