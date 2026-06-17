# Password hashing utility from Passlib.
# Used to securely hash and verify user passwords.
from passlib.context import CryptContext

# JWT (JSON Web Token) library used for authentication token generation.
from jose import jwt

# Date and time utilities used to set token expiration times.
from datetime import datetime, timedelta


# ============================================================
# JWT Configuration
# ============================================================

# Secret key used to sign JWT tokens.
# In production, this should be stored securely in environment variables.
SECRET_KEY = "super-secret-workshop-key"

# Algorithm used for JWT token encryption.
ALGORITHM = "HS256"


# ============================================================
# Password Hashing Configuration
# ============================================================

# Configure Passlib to use bcrypt for password hashing.
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# ============================================================
# Password Helper Functions
# ============================================================

def hash_password(password: str):
    """
    Generate a secure bcrypt hash for a plain text password.

    Args:
        password (str): User password in plain text.

    Returns:
        str: Hashed password.
    """
    return pwd_context.hash(password)


def verify_password(plain_password, hashed_password):
    """
    Verify that a plain text password matches its stored hash.

    Args:
        plain_password (str): Password entered by the user.
        hashed_password (str): Password hash stored in the database.

    Returns:
        bool: True if passwords match, otherwise False.
    """
    return pwd_context.verify(
        plain_password,
        hashed_password
    )


# ============================================================
# JWT Token Generation
# ============================================================

def create_access_token(data: dict):
    """
    Create a JWT access token containing user information.

    The token remains valid for 8 hours before expiring.

    Args:
        data (dict): Payload data such as username and role.

    Returns:
        str: Encoded JWT token.
    """

    # Create a copy of the supplied payload.
    to_encode = data.copy()

    # Set token expiration time to 8 hours from creation.
    expire = datetime.utcnow() + timedelta(hours=8)

    # Add expiration timestamp to the payload.
    to_encode.update({"exp": expire})

    # Generate and return the signed JWT token.
    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )