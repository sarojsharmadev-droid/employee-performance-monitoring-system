# SQLAlchemy engine used to establish a connection to the PostgreSQL database.
from sqlalchemy import create_engine

# SQLAlchemy utilities for creating database sessions and model base classes.
from sqlalchemy.orm import sessionmaker, declarative_base


# ============================================================
# Database Configuration
# ============================================================

# PostgreSQL database connection string.
# Format:
# postgresql://username:password@host/database_name
DATABASE_URL = "postgresql://performance_user:password123@localhost/performance_app"


# ============================================================
# Database Engine
# ============================================================

# Create the SQLAlchemy engine responsible for managing
# connections between the application and PostgreSQL.
engine = create_engine(DATABASE_URL)


# ============================================================
# Session Factory
# ============================================================

# SessionLocal creates independent database sessions.
# Each API request typically receives its own session instance.
SessionLocal = sessionmaker(
    autocommit=False,  # Changes must be committed manually.
    autoflush=False,   # Prevent automatic flushing of pending changes.
    bind=engine        # Attach sessions to the configured database engine.
)


# ============================================================
# Base Model Class
# ============================================================

# Base class used by all SQLAlchemy ORM models.
# Every database table model should inherit from Base.
Base = declarative_base()