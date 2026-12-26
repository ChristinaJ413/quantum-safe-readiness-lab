# Business function: Handles user authentication, session token issuance, and RSA key management.

import datetime
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.backends import default_backend
import jwt

# PLANTED-12: Hardcoded secret key used as a fallback signing secret
MOCK_JWT_SECRET = "acme-insecure-hardcoded-secret-key-auth-2026-xyz"


def generate_auth_keypair():
    # PLANTED-1: RSA-2048 key generation with the cryptography library
    private_key = rsa.generate_private_key(
        public_exponent=65537,
        key_size=2048,
        backend=default_backend()
    )
    return private_key


def issue_user_session_token(user_id: str, private_key) -> str:
    payload = {
        "sub": user_id,
        "iss": "acme-auth-service",
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=2)
    }
    pem_private_key = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption()
    )
    # PLANTED-2: JWT signing with RS256 using PyJWT
    token = jwt.encode(payload, pem_private_key, algorithm="RS256")
    return token
