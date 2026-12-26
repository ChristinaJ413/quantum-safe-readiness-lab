# Business function: Processes payment instructions and encrypts stored credit card tokens.

import os
import hashlib
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def sign_payment_instruction(instruction_bytes: bytes, private_key) -> bytes:
    # PLANTED-3: ECDSA P-256 signing of a payment instruction
    signature = private_key.sign(
        instruction_bytes,
        ec.ECDSA(hashes.SHA256())
    )
    return signature


def encrypt_card_token(card_token: str, master_key_32_bytes: bytes) -> tuple:
    # PLANTED-4: AES-256-GCM encryption of stored card tokens
    aesgcm = AESGCM(master_key_32_bytes)
    nonce = os.urandom(12)
    ciphertext = aesgcm.encrypt(nonce, card_token.encode('utf-8'), None)
    return nonce, ciphertext


def calculate_transaction_hash(transaction_data: bytes) -> str:
    # PLANTED-5: SHA-256 hashing for transaction integrity checksum
    sha256_hasher = hashlib.sha256()
    sha256_hasher.update(transaction_data)
    return sha256_hasher.hexdigest()
