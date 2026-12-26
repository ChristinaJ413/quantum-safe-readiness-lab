# Business function: Packages and cryptographically signs firmware updates for POS payment terminals.

from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes


def sign_firmware_binary(firmware_bytes: bytes, rsa_private_key: rsa.RSAPrivateKey) -> bytes:
    # PLANTED-11: RSA-2048 signing of a firmware update file
    signature = rsa_private_key.sign(
        firmware_bytes,
        padding.PSS(
            mgf=padding.MGF1(hashes.SHA256()),
            salt_length=padding.PSS.MAX_LENGTH
        ),
        hashes.SHA256()
    )
    return signature


def verify_firmware_binary(firmware_bytes: bytes, signature: bytes, rsa_public_key: rsa.RSAPublicKey) -> bool:
    try:
        rsa_public_key.verify(
            signature,
            firmware_bytes,
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.MAX_LENGTH
            ),
            hashes.SHA256()
        )
        return True
    except Exception:
        return False
