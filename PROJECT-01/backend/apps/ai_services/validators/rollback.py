"""
Rollback Manager — automatic recovery when validation fails.

Strategy:
    1. BEFORE any AI-modified data is written to DB, snapshot the current state
    2. If validation fails CRITICAL/HIGH, restore from snapshot
    3. Maintain a rollback chain (up to N deep) for nested operations
    4. Log all rollback events for debugging and audit

The rollback operates at the parsed_data level — it restores the entire
resume state, not individual fields. This is the safest approach.
"""

from __future__ import annotations

import json
import logging
import uuid
from collections import OrderedDict
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Callable, Dict, List, Optional

logger = logging.getLogger("ai_services.rollback")


@dataclass
class Snapshot:
    """A point-in-time copy of resume parsed_data."""
    id: str
    resume_id: str
    data: Dict[str, Any]
    source: str           # "pre_ai_write", "pre_validation", "manual"
    created_at: datetime
    metadata: Dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "resume_id": self.resume_id,
            "source": self.source,
            "created_at": self.created_at.isoformat(),
            "metadata": self.metadata,
            "data_keys": list(self.data.keys()),
        }


class RollbackManager:
    """
    Manages snapshots and rollback for resume data.

    Usage:
        manager = RollbackManager(max_snapshots=10)

        # Before AI writes
        snapshot = manager.snapshot(resume_id, current_data, source="pre_ai_write")

        # ... AI modifies data, validation runs ...

        # If validation fails
        if not pipeline_result.overall_passed:
            restored_data = manager.rollback(snapshot.id)
    """

    def __init__(self, max_snapshots: int = 10):
        self._snapshots: OrderedDict[str, Snapshot] = OrderedDict()
        self._max_snapshots = max_snapshots

    def snapshot(
        self,
        resume_id: str,
        data: Dict[str, Any],
        source: str = "pre_ai_write",
        metadata: Optional[Dict[str, Any]] = None,
    ) -> Snapshot:
        """
        Create a point-in-time snapshot of resume data.

        The data is DEEP COPIED — mutations to the original don't affect the snapshot.
        """
        snapshot_id = str(uuid.uuid4())

        # Deep copy via JSON serialization
        data_copy = json.loads(json.dumps(data))

        snapshot = Snapshot(
            id=snapshot_id,
            resume_id=resume_id,
            data=data_copy,
            source=source,
            created_at=datetime.now(timezone.utc),
            metadata=metadata or {},
        )

        self._snapshots[snapshot_id] = snapshot

        # Enforce max snapshots — remove oldest
        while len(self._snapshots) > self._max_snapshots:
            oldest_id, _ = self._snapshots.popitem(last=False)
            logger.debug(f"Evicted oldest snapshot {oldest_id}")

        logger.info(
            f"Snapshot created: {snapshot_id} for resume {resume_id} "
            f"(source={source}, keys={list(data_copy.keys())})"
        )

        return snapshot

    def rollback(self, snapshot_id: str) -> Optional[Dict[str, Any]]:
        """
        Restore data from a snapshot.

        Returns the restored data dict, or None if snapshot not found.
        The snapshot is NOT deleted after rollback (for audit trail).
        """
        snapshot = self._snapshots.get(snapshot_id)
        if not snapshot:
            logger.warning(f"Snapshot {snapshot_id} not found — rollback impossible")
            return None

        logger.info(
            f"Rollback executed: snapshot {snapshot_id} → resume {snapshot.resume_id} "
            f"(source was: {snapshot.source})"
        )

        # Return a deep copy so the snapshot remains pristine
        return json.loads(json.dumps(snapshot.data))

    def get_latest_for_resume(self, resume_id: str) -> Optional[Snapshot]:
        """Get the most recent snapshot for a given resume."""
        for snapshot in reversed(self._snapshots.values()):
            if snapshot.resume_id == resume_id:
                return snapshot
        return None

    def get_snapshots_for_resume(self, resume_id: str) -> List[Snapshot]:
        """Get all snapshots for a given resume, oldest first."""
        return [s for s in self._snapshots.values() if s.resume_id == resume_id]

    def has_snapshot(self, snapshot_id: str) -> bool:
        return snapshot_id in self._snapshots

    def clear(self, resume_id: Optional[str] = None) -> int:
        """Clear snapshots. If resume_id given, only clear for that resume."""
        if resume_id:
            before = len(self._snapshots)
            self._snapshots = OrderedDict(
                (k, v) for k, v in self._snapshots.items()
                if v.resume_id != resume_id
            )
            return before - len(self._snapshots)
        else:
            count = len(self._snapshots)
            self._snapshots.clear()
            return count

    @property
    def stats(self) -> Dict[str, Any]:
        """Return snapshot statistics."""
        resume_ids = set(s.resume_id for s in self._snapshots.values())
        return {
            "total_snapshots": len(self._snapshots),
            "unique_resumes": len(resume_ids),
            "resume_ids": list(resume_ids),
        }


# ─── Decorator for safe AI writes ───────────────────────────────────────────

def safe_ai_write(
    rollback_manager: RollbackManager,
    resume_id: str,
    current_data: Dict[str, Any],
    write_fn: Callable[[Dict[str, Any]], Any],
    source: str = "ai_generation",
) -> Dict[str, Any]:
    """
    Execute an AI write with automatic rollback on failure.

    Args:
        rollback_manager: The rollback manager instance
        resume_id: ID of the resume being modified
        current_data: Current parsed_data before AI modification
        write_fn: Function that mutates data in-place and returns success bool
        source: Source label for the snapshot

    Returns:
        The (potentially restored) data after write attempt

    Raises:
        Never raises — failures are handled via rollback.
    """
    # Snapshot before
    snapshot = rollback_manager.snapshot(
        resume_id=resume_id,
        data=current_data,
        source=f"pre_{source}",
    )

    try:
        # Work on a deep copy
        modified_data = json.loads(json.dumps(current_data))

        # Execute the write function
        success = write_fn(modified_data)

        if success is False:
            logger.warning(f"Write function returned False for resume {resume_id}, rolling back")
            restored = rollback_manager.rollback(snapshot.id)
            return restored or current_data

        return modified_data

    except Exception as e:
        logger.error(f"AI write failed for resume {resume_id}: {e}, rolling back")
        restored = rollback_manager.rollback(snapshot.id)
        return restored or current_data
