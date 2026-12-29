//! Compiled pre-render prompt linter mirroring studio/lib/prompt_lint.py (h3_skill rules).

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LintResult {
    pub ok: bool,
    pub errors: Vec<String>,
    pub warnings: Vec<String>,
}

pub fn lint_shot_prompt(
    prompt: &str,
    duration_sec: f64,
    picture_count: usize,
    has_first_frame: bool,
    dialogue: &str,
    forbidden_terms: &[&str],
) -> LintResult {
    let text = prompt.trim();
    let mut errors = Vec::new();
    let mut warnings = Vec::new();

    if text.is_empty() {
        errors.push("Prompt is empty.".to_string());
        return LintResult { ok: false, errors, warnings };
    }

    let lower = text.to_lowercase();

    // Check <Picture N> indices against bound picture_count.
    let mut rest = lower.as_str();
    while let Some(pos) = rest.find("<picture ") {
        let after = &rest[pos + 9..];
        if let Some(end) = after.find('>') {
            if let Ok(idx) = after[..end].trim().parse::<usize>() {
                if idx < 1 || idx > picture_count {
                    errors.push(format!(
                        "<Picture {idx}> is referenced, but only {picture_count} picture slot(s) are bound."
                    ));
                }
            }
            rest = &after[end + 1..];
        } else {
            break;
        }
    }

    for (phrase, msg) in [
        ("reference sheet", "Avoid asking H3 to display a reference sheet."),
        ("turnaround", "Avoid 'turnaround' inside a video shot prompt."),
        ("collage", "Avoid 'collage' in single-shot prompts."),
        ("split screen", "Avoid 'split screen' unless intentionally multi-panel."),
    ] {
        if lower.contains(phrase) {
            warnings.push(msg.to_string());
        }
    }

    for term in forbidden_terms {
        let t = term.trim().to_lowercase();
        if !t.is_empty() && lower.contains(&t) {
            warnings.push(format!("Forbidden term '{}' found in prompt.", term.trim()));
        }
    }

    let spoken = dialogue.trim();
    if !spoken.is_empty() && duration_sec > 0.0 {
        let words = spoken.split_whitespace().count();
        let wps = (words as f64) / duration_sec;
        if wps > 3.2 {
            warnings.push(format!(
                "Dialogue may be too dense for {duration_sec}s ({words} words, {wps:.1} words/s)."
            ));
        }
    }

    if has_first_frame
        && !["first frame", "supplied frame", "begin on", "start from", "preserve composition"]
            .iter()
            .any(|hint| lower.contains(hint))
    {
        warnings.push(
            "A first_frame is attached, but the prompt does not explicitly instruct H3 to begin on/preserve it."
                .to_string(),
        );
    }

    LintResult {
        ok: errors.is_empty(),
        errors,
        warnings,
    }
}
