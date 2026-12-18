
from datetime import datetime, timedelta, timezone
import os

import jwt
from bson import ObjectId
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
from pwdlib import PasswordHash

from app.database.connection import db

load_dotenv()

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

password_hash = PasswordHash.recommended()
security = HTTPBearer()

SECRET_KEY = os.getenv("JWT_SECRET_KEY")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


# -----------------------------
# REQUEST MODELS
# -----------------------------

class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    phone: str = ""


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# -----------------------------
# CREATE JWT TOKEN
# -----------------------------

def create_access_token(user_id: str, role: str):

    if not SECRET_KEY:
        raise RuntimeError("JWT_SECRET_KEY is missing from .env")

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": user_id,
        "role": role,
        "exp": expire
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


# -----------------------------
# VERIFY JWT TOKEN
# -----------------------------

def get_user_from_token(token: str):

    if not SECRET_KEY:
        raise RuntimeError("JWT_SECRET_KEY is missing from .env")

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if not user_id or not ObjectId.is_valid(user_id):
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

        user = db.users.find_one({
            "_id": ObjectId(user_id)
        })

        if not user:
            raise HTTPException(
                status_code=401,
                detail="User not found"
            )

        return user

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401,
            detail="Token expired. Please login again."
        )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid authentication token"
        )


# -----------------------------
# AUTHENTICATION DEPENDENCY
# -----------------------------

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return get_user_from_token(credentials.credentials)


# -----------------------------
# REGISTER
# -----------------------------

@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED
)
def register(data: RegisterRequest):

    email = str(data.email).lower().strip()

    if db.users.find_one({"email": email}):
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    user = {
        "name": data.name.strip(),
        "email": email,
        "phone": data.phone.strip(),
        "hashed_password": password_hash.hash(data.password),
        "role": "citizen",
        "created_at": datetime.now(timezone.utc)
    }

    result = db.users.insert_one(user)

    token = create_access_token(
        str(result.inserted_id),
        user["role"]
    )

    return {
        "message": "Registration successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(result.inserted_id),
            "name": user["name"],
            "email": user["email"],
            "role": user["role"]
        }
    }


# -----------------------------
# LOGIN
# -----------------------------

@router.post("/login")
def login(data: LoginRequest):

    email = str(data.email).lower().strip()

    # Find user in MongoDB
    user = db.users.find_one({
        "email": email
    })

    # Debug information
    print("\n========== LOGIN DEBUG ==========")
    print("DATABASE:", db.name)

    if user:
        print("EMAIL:", user.get("email"))
        print("ROLE FROM DATABASE:", user.get("role"))
    else:
        print("USER NOT FOUND")

    print("=================================\n")

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    stored_password = user.get("hashed_password")

    if not stored_password or not password_hash.verify(
        data.password,
        stored_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Always use the role stored in MongoDB
    role = str(user.get("role", "citizen")).lower().strip()

    allowed_roles = ["citizen", "admin", "staff"]

    if role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Invalid user role"
        )

    # Generate JWT
    token = create_access_token(
        str(user["_id"]),
        role
    )

    print("LOGIN SUCCESSFUL")
    print("FINAL LOGIN ROLE:", role)

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "name": user.get("name", ""),
            "email": user["email"],
            "role": role
        }
    }


# -----------------------------
# GET CURRENT USER PROFILE
# -----------------------------

@router.get("/me")
def get_my_profile(
    current_user: dict = Depends(get_current_user)
):

    return {
        "id": str(current_user["_id"]),
        "name": current_user.get("name", ""),
        "email": current_user["email"],
        "phone": current_user.get("phone", ""),
        "role": current_user.get("role", "citizen")
    }
