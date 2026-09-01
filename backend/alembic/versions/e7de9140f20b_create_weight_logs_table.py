"""create weight_logs table

Revision ID: e7de9140f20b
Revises: 366e9aca9f7e
Create Date: 2026-09-01 13:53:07.270043

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'e7de9140f20b'
down_revision: Union[str, Sequence[str], None] = '366e9aca9f7e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        'weight_logs',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('user_id', sa.UUID(), nullable=False),
        sa.Column('weight_kg', sa.Numeric(precision=5, scale=2), nullable=False),
        sa.Column('logged_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint('weight_kg > 0', name='ck_weight_positive'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    op.create_index(
        op.f('ix_weight_logs_user_id'),
        'weight_logs',
        ['user_id'],
        unique=False
    )

    op.create_index(
        'ix_weight_logs_user_id_logged_at',
        'weight_logs',
        ['user_id', 'logged_at'],
        unique=False
    )


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_index(
        'ix_weight_logs_user_id_logged_at',
        table_name='weight_logs'
    )

    op.drop_index(
        op.f('ix_weight_logs_user_id'),
        table_name='weight_logs'
    )

    op.drop_table('weight_logs')