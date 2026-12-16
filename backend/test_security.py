
from app.utils.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token,
)


# 1. Password hashing
password = "Velox@123"

hashed_password = hash_password(password)

print("Password hashed successfully!")


# 2. Password verification
is_valid = verify_password(
    password,
    hashed_password,
)

print("Password verification:", is_valid)


# 3. JWT generation
token = create_access_token({
    "sub": "1",
    "role": "customer",
})

print("JWT generated successfully!")


# 4. JWT verification
payload = decode_access_token(token)

print("Decoded JWT:", payload)
