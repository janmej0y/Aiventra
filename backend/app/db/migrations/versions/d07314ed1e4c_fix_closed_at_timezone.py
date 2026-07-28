"""fix closed_at timezone

Revision ID: d07314ed1e4c
Revises: d9c4698e722a
Create Date: 2026-07-27 22:52:22.802006

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = 'd07314ed1e4c'
down_revision = 'd9c4698e722a'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column('complaints', 'closed_at',
               existing_type=postgresql.TIMESTAMP(),
               type_=sa.DateTime(timezone=True),
               existing_nullable=True)


def downgrade() -> None:
    op.alter_column('complaints', 'closed_at',
               existing_type=sa.DateTime(timezone=True),
               type_=postgresql.TIMESTAMP(),
               existing_nullable=True)
