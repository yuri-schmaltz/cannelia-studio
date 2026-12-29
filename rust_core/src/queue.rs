//! Persistent-ready render queue state machine with deduplication and single-GPU guard.

use std::collections::HashSet;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum JobStatus {
    Planned,
    Submitted,
    Running,
    Completed,
    Failed,
    SubmissionUnknown,
}

#[derive(Debug, Clone)]
pub struct QueueJob {
    pub shot_id: String,
    pub signature: String,
    pub status: JobStatus,
}

#[derive(Debug, Default)]
pub struct RenderQueue {
    jobs: Vec<QueueJob>,
    seen_signatures: HashSet<String>,
    gpu_busy: bool,
}

impl RenderQueue {
    pub fn new() -> Self {
        Self::default()
    }

    /// Enqueue a job if its signature has not already been scheduled.
    pub fn enqueue(&mut self, shot_id: impl Into<String>, signature: impl Into<String>) -> bool {
        let sig = signature.into();
        if !self.seen_signatures.insert(sig.clone()) {
            return false;
        }
        self.jobs.push(QueueJob {
            shot_id: shot_id.into(),
            signature: sig,
            status: JobStatus::Planned,
        });
        true
    }

    /// Acquire the single-GPU lock and transition the next Planned job to Submitted.
    pub fn next_to_submit(&mut self) -> Option<&mut QueueJob> {
        if self.gpu_busy {
            return None;
        }
        let job = self.jobs.iter_mut().find(|j| j.status == JobStatus::Planned)?;
        job.status = JobStatus::Submitted;
        self.gpu_busy = true;
        Some(job)
    }

    pub fn mark_completed(&mut self, shot_id: &str) {
        if let Some(job) = self.jobs.iter_mut().find(|j| j.shot_id == shot_id) {
            job.status = JobStatus::Completed;
            self.gpu_busy = false;
        }
    }

    pub fn len(&self) -> usize {
        self.jobs.len()
    }

    pub fn is_empty(&self) -> bool {
        self.jobs.is_empty()
    }
}
