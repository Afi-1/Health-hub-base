"""create mood_checkins table

Revision ID: 45d86f45988e
Revises: e7de9140f20b
Create Date: 2026-09-01 14:03:10.174363

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '45d86f45988e'
down_revision: Union[str, Sequence[str], None] = 'e7de9140f20b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    op.create_table(
        'mood_checkins',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('user_id', sa.UUID(), nullable=False),
        sa.Column('mood_rating', sa.Integer(), nullable=False),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('logged_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            'mood_rating BETWEEN 1 AND 5',
            name='ck_mood_rating_range'
        ),
        sa.ForeignKeyConstraint(
            ['user_id'],
            ['users.id'],
            ondelete='CASCADE'
        ),
        sa.PrimaryKeyConstraint('id')
    )

    op.create_index(
        op.f('ix_mood_checkins_user_id'),
        'mood_checkins',
        ['user_id'],
        unique=False
    )

    op.create_index(
        'ix_mood_checkins_user_id_logged_at',
        'mood_checkins',
        ['user_id', 'logged_at'],
        unique=False
    )


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_index(
        'ix_mood_checkins_user_id_logged_at',
        table_name='mood_checkins'
    )

    op.drop_index(
        op.f('ix_mood_checkins_user_id'),
        table_name='mood_checkins'
    )

    op.drop_table('mood_checkins')