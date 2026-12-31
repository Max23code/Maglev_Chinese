//! The identity of one admitted transfer, independent of its reusable row ID.

use crate::{EngineError, ErrorCode};
use std::{fmt::Write, io::Read};

/// Android 7 supports /dev/urandom even where its system call is unavailable.
pub(crate) fn new() -> Option<String> {
    let mut bytes = [0u8; 16];
    std::fs::File::open("/dev/urandom").ok()?.read_exact(&mut bytes).ok()?;
    let mut token = String::with_capacity(32);
    for byte in bytes {
        write!(&mut token, "{byte:02x}").ok()?;
    }
    Some(token)
}

pub(crate) fn require(current: Option<&str>, expected: &str) -> Result<(), EngineError> {
    if expected.is_empty() || current != Some(expected) {
        return Err(stale());
    }
    Ok(())
}

pub(crate) fn stale() -> EngineError {
    EngineError::new(ErrorCode::StaleTransfer, "该传输已变更。请重新选择。")
}

pub(crate) fn not_active() -> EngineError {
    EngineError::new(ErrorCode::NotActive, "该传输已不再进行中。")
}

pub(crate) fn not_saved() -> EngineError {
    EngineError::internal("无法保存该传输的详细信息。请重试。")
}
