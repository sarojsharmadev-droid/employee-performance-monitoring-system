# Database session factory used to communicate with the database.
from db import SessionLocal

# User database model.
from models import UserDB

# Password hashing utility used to securely store passwords.
from auth import hash_password


# ============================================================
# Database Connection
# ============================================================

# Create a database session.
db = SessionLocal()


# ============================================================
# Default System Users
# ============================================================

# Initial user accounts created when seeding the database.
# Passwords will be hashed before being stored.
users = [
    {
        "username": "admin",
        "email": "admin@example.com",
        "password": "admin123",
        "role": "Admin",
    },
    {
        "username": "manager",
        "email": "manager@example.com",
        "password": "manager123",
        "role": "Manager",
    },
    {
        "username": "employee",
        "email": "employee@example.com",
        "password": "employee123",
        "role": "Employee",
    },
]


# ============================================================
# Create Users If They Do Not Already Exist
# ============================================================

for user in users:

    # Check whether a user with the same username already exists.
    existing_user = (
        db.query(UserDB)
        .filter(UserDB.username == user["username"])
        .first()
    )

    # Create the user only if it does not already exist.
    if not existing_user:

        # Hash the plain text password before storing it.
        new_user = UserDB(
            username=user["username"],
            email=user["email"],
            hashed_password=hash_password(user["password"]),
            role=user["role"],
        )

        # Add the new user to the current database transaction.
        db.add(new_user)


# ============================================================
# Save Changes
# ============================================================

# Commit all newly added users to the database.
db.commit()

# Close the database session and release resources.
db.close()


# ============================================================
# Confirmation Message
# ============================================================

print("Users created successfully.")