# Business function: Generates legacy audit reports and encrypts exported archive batches.

import hashlib
import os
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend


def generate_legacy_record_id(record_payload: bytes) -> str:
    # PLANTED-6: SHA-1 hashing for legacy record deduplication
    sha1_hasher = hashlib.sha1()
    sha1_hasher.update(record_payload)
    return sha1_hasher.hexdigest()


def compute_legacy_report_checksum(file_content: bytes) -> str:
    # PLANTED-7: MD5 file checksum for legacy export verification
    md5_hasher = hashlib.md5()
    md5_hasher.update(file_content)
    return md5_hasher.hexdigest()


def encrypt_legacy_export_archive(archive_bytes: bytes, key_16_bytes: bytes) -> tuple:
    # PLANTED-8: AES-128-CBC encryption for legacy exported archive files
    iv = os.urandom(16)
    cipher = Cipher(algorithms.AES(key_16_bytes), modes.CBC(iv), backend=default_backend())
    encryptor = cipher.encryptor()
    # Note: Pad archive bytes to block size 16 for standard CBC demo
    padding_len = 16 - (len(archive_bytes) % 16)
    padded_data = archive_bytes + bytes([padding_len] * padding_len)
    ciphertext = encryptor.update(padded_data) + encryptor.finalize()
    return iv, ciphertext
