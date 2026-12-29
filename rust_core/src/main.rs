use h3_core::audit::{fingerprint_file, has_portuguese_keywords, has_turkish_chars};
use h3_core::desktop::DesktopConfig;
use h3_core::prompt_lint::lint_shot_prompt;
use std::env;
use std::path::Path;

fn main() {
    let args: Vec<String> = env::args().collect();
    let cfg = DesktopConfig::default();

    if args.len() >= 3 && args[1] == "fingerprint" {
        let path = Path::new(&args[2]);
        match fingerprint_file(path) {
            Ok(hash) => println!("{hash}  {}", path.display()),
            Err(e) => {
                eprintln!("error: {e}");
                std::process::exit(1);
            }
        }
        return;
    }

    if args.len() >= 3 && args[1] == "lint" {
        let res = lint_shot_prompt(&args[2], 5.0, 1, false, "", &[]);
        println!("ok={} errors={} warnings={}", res.ok, res.errors.len(), res.warnings.len());
        for err in res.errors {
            println!("ERROR: {err}");
        }
        for warn in res.warnings {
            println!("WARN: {warn}");
        }
        return;
    }

    println!("h3-core v0.1.0");
    println!("  studio: {}", cfg.studio_url());
    println!("  comfy:  {}", cfg.comfy_url());
    println!("  commands: fingerprint <file> | lint <prompt>");
    let _ = (has_turkish_chars(""), has_portuguese_keywords(""));
}

#[cfg(test)]
mod tests {
    use h3_core::audit::{fingerprint_bytes, has_portuguese_keywords, has_turkish_chars};
    use h3_core::desktop::DesktopConfig;
    use h3_core::media_triage::find_quietest_cut;
    use h3_core::prompt_lint::lint_shot_prompt;
    use h3_core::queue::{JobStatus, RenderQueue};

    #[test]
    fn test_audit_helpers() {
        assert_eq!(fingerprint_bytes(b"kiki"), fingerprint_bytes(b"kiki"));
        assert!(has_turkish_chars("Yeni kayıt"));
        assert!(has_portuguese_keywords("Unir cenas"));
        assert!(!has_turkish_chars("Hello world"));
    }

    #[test]
    fn test_desktop_config_urls() {
        let cfg = DesktopConfig::default();
        assert_eq!(cfg.studio_url(), "http://127.0.0.1:42003");
        assert_eq!(cfg.comfy_url(), "http://127.0.0.1:8188");
    }

    #[test]
    fn test_media_triage_finds_quietest_window() {
        let samples = vec![5000_i16, 5000, 10, 0, 5, 4000, 4000];
        assert_eq!(find_quietest_cut(&samples, 3, 4), Some(2));
    }

    #[test]
    fn test_prompt_lint_checks_bounds_and_first_frame() {
        let bad = lint_shot_prompt("<Picture 2> walking.", 4.0, 1, true, "", &[]);
        assert!(!bad.ok);
        assert_eq!(bad.errors.len(), 1);
        assert_eq!(bad.warnings.len(), 1);

        let good = lint_shot_prompt(
            "Begin on the supplied first frame. <Picture 1> blinks.",
            4.0,
            1,
            true,
            "",
            &[],
        );
        assert!(good.ok);
        assert!(good.errors.is_empty());
        assert!(good.warnings.is_empty());
    }

    #[test]
    fn test_queue_deduplicates_and_locks_gpu() {
        let mut q = RenderQueue::new();
        assert!(q.enqueue("T001", "sig-1"));
        assert!(!q.enqueue("T001_DUP", "sig-1"));
        assert!(q.enqueue("T002", "sig-2"));
        assert_eq!(q.len(), 2);

        let first = q.next_to_submit().unwrap();
        assert_eq!(first.shot_id, "T001");
        assert_eq!(first.status, JobStatus::Submitted);

        // GPU is busy, so second job cannot be submitted yet.
        assert!(q.next_to_submit().is_none());

        q.mark_completed("T001");
        let second = q.next_to_submit().unwrap();
        assert_eq!(second.shot_id, "T002");
    }
}
