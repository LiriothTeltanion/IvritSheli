"""Allow learner accounts that sign in with a personal key instead of a provider.

A key account needs no new column: ``provider`` says ``key`` and
``provider_user_id`` holds a one-way digest of the key. The key itself is shown
to the learner once and is never stored.

Revision ID: 20261229_0008
Revises: 20260826_0007
"""

from __future__ import annotations

from alembic import op

revision = "20261229_0008"
down_revision = "20260826_0007"
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Widen the provider check; no existing row changes."""
    op.execute(
        """
        ALTER TABLE users DROP CONSTRAINT users_provider_check;
        ALTER TABLE users ADD CONSTRAINT users_provider_check
            CHECK (provider IN ('github', 'google', 'demo', 'key'));
        """
    )


def downgrade() -> None:
    """Restore the old check only when that cannot strand a learner."""
    op.execute(
        """
        DO $$
        BEGIN
            IF EXISTS (SELECT 1 FROM users WHERE provider = 'key') THEN
                RAISE EXCEPTION 'Key accounts exist; downgrade would strand learner data';
            END IF;
        END
        $$;
        ALTER TABLE users DROP CONSTRAINT users_provider_check;
        ALTER TABLE users ADD CONSTRAINT users_provider_check
            CHECK (provider IN ('github', 'google', 'demo'));
        """
    )
