# ==================================================
# BATTLE SHIELD AI - Secure Tactical Messaging Module
# (Replaces the old audio steganography approach)
# --------------------------------------------------
# Provides simple, explicit message encryption/decryption
# for short tactical text messages sent between units.
# No data is hidden inside media files - messages are
# transmitted as clearly-marked encrypted text payloads.
# ==================================================

SECRET_KEY = 42  # shared XOR key (placeholder - swap for a real cipher e.g. AES in production)


def encrypt_message(message: str, key: int = SECRET_KEY) -> str:
    """Encrypts a tactical text message using a simple XOR cipher."""
    return ''.join(chr(ord(c) ^ key) for c in message)


def decrypt_message(cipher_text: str, key: int = SECRET_KEY) -> str:
    """Decrypts a message previously encrypted with encrypt_message()."""
    return ''.join(chr(ord(c) ^ key) for c in cipher_text)  # XOR is symmetric


def build_message_payload(sender_id: str, message: str) -> dict:
    """Builds a JSON-ready payload for sending an encrypted tactical message."""
    return {
        "sender_id": sender_id,
        "cipher_text": encrypt_message(message),
    }


def read_message_payload(payload: dict) -> str:
    """Reads back the plain-text message from a received payload."""
    return decrypt_message(payload["cipher_text"])


# Example usage:
# payload = build_message_payload("UNIT_7", "ENEMY AT NORTH RIDGE")
# print(read_message_payload(payload))
