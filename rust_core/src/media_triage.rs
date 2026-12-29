//! Fast PCM energy analysis for finding low-energy cut points near shot edges.

/// Compute mean squared energy of a 16-bit PCM slice.
pub fn pcm_energy(samples: &[i16]) -> f64 {
    if samples.is_empty() {
        return 0.0;
    }
    let sum_sq: f64 = samples.iter().map(|&s| (s as f64) * (s as f64)).sum();
    sum_sq / (samples.len() as f64)
}

/// Find the starting index of the lowest-energy window within the first `max_search` samples.
pub fn find_quietest_cut(samples: &[i16], window: usize, max_search: usize) -> Option<usize> {
    if window == 0 || samples.len() < window {
        return None;
    }
    let limit = samples.len().saturating_sub(window).min(max_search);
    let mut best_idx = 0;
    let mut best_energy = f64::INFINITY;
    for i in 0..=limit {
        let energy = pcm_energy(&samples[i..i + window]);
        if energy < best_energy {
            best_energy = energy;
            best_idx = i;
        }
    }
    Some(best_idx)
}
