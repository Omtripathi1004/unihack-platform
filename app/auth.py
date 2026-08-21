from typing import Optional, Dict, Any, List
from pydantic import BaseModel
import uuid
import datetime

class User(BaseModel):
    id: str
    email: str
    name: str
    role: str
    avatar_initials: str
    avatar_color: str = "#6366f1"
    last_login: Optional[str] = None
    permissions: List[str] = []

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str
    role: str = "Catalog Manager"

class AuthResponse(BaseModel):
    token: str
    user: User
    message: str = "Authentication successful"

# In-memory user database with rich demo users
USERS_DB: Dict[str, Dict[str, Any]] = {
    "admin@omnicatalog.ai": {
        "id": "USR-001",
        "email": "admin@omnicatalog.ai",
        "password": "admin123",
        "name": "Alex Vance",
        "role": "Lead Architect",
        "avatar_initials": "AV",
        "avatar_color": "#6366f1",
        "permissions": ["admin:all", "catalog:write", "enrich:run", "export:all"]
    },
    "engineer@omnicatalog.ai": {
        "id": "USR-002",
        "email": "engineer@omnicatalog.ai",
        "password": "engineer123",
        "name": "Priya Sharma",
        "role": "AI Data Engineer",
        "avatar_initials": "PS",
        "avatar_color": "#06b6d4",
        "permissions": ["catalog:read", "enrich:run", "schema:edit"]
    },
    "vendor@supplier.com": {
        "id": "USR-003",
        "email": "vendor@supplier.com",
        "password": "vendor123",
        "name": "Marcus Reed",
        "role": "Supplier Catalog Manager",
        "avatar_initials": "MR",
        "avatar_color": "#10b981",
        "permissions": ["catalog:read", "batch:upload", "export:basic"]
    }
}

SESSIONS: Dict[str, str] = {} # token -> email
ACTIVITY_LOGS: List[Dict[str, Any]] = [
    {"user": "Alex Vance", "action": "Logged in to OmniData Suite", "timestamp": "Just now"},
    {"user": "Alex Vance", "action": "Enriched Grundfos CR10-8 Pump Specifications", "timestamp": "2 mins ago"},
    {"user": "Priya Sharma", "action": "Validated UNSPSC Taxonomy Tree v26", "timestamp": "15 mins ago"}
]

class AuthService:
    @classmethod
    def login(cls, req: LoginRequest) -> Optional[AuthResponse]:
        email_clean = req.email.lower().strip()
        user_data = USERS_DB.get(email_clean)
        if not user_data or user_data["password"] != req.password:
            return None
        
        token = f"tok_{uuid.uuid4().hex}"
        SESSIONS[token] = user_data["email"]
        now_str = datetime.datetime.now().strftime("%b %d, %H:%M")
        user_data["last_login"] = now_str
        
        ACTIVITY_LOGS.insert(0, {
            "user": user_data["name"],
            "action": f"Signed in as {user_data['role']}",
            "timestamp": "Just now"
        })
        
        user = User(
            id=user_data["id"],
            email=user_data["email"],
            name=user_data["name"],
            role=user_data["role"],
            avatar_initials=user_data["avatar_initials"],
            avatar_color=user_data.get("avatar_color", "#6366f1"),
            last_login=now_str,
            permissions=user_data.get("permissions", ["catalog:read"])
        )
        return AuthResponse(token=token, user=user)

    @classmethod
    def register(cls, req: RegisterRequest) -> AuthResponse:
        email = req.email.lower().strip()
        user_id = f"USR-{uuid.uuid4().hex[:6].upper()}"
        initials = "".join([part[0].upper() for part in req.name.split()[:2]]) or "U"
        
        user_data = {
            "id": user_id,
            "email": email,
            "password": req.password,
            "name": req.name,
            "role": req.role,
            "avatar_initials": initials,
            "avatar_color": "#ec4899",
            "last_login": datetime.datetime.now().strftime("%b %d, %H:%M"),
            "permissions": ["catalog:read", "enrich:run", "export:basic"]
        }
        USERS_DB[email] = user_data
        
        token = f"tok_{uuid.uuid4().hex}"
        SESSIONS[token] = email
        
        ACTIVITY_LOGS.insert(0, {
            "user": req.name,
            "action": f"Registered new account as {req.role}",
            "timestamp": "Just now"
        })
        
        user = User(
            id=user_id,
            email=email,
            name=req.name,
            role=req.role,
            avatar_initials=initials,
            avatar_color=user_data["avatar_color"],
            last_login=user_data["last_login"],
            permissions=user_data["permissions"]
        )
        return AuthResponse(token=token, user=user)

    @classmethod
    def get_current_user(cls, token: Optional[str]) -> Optional[User]:
        if not token or token not in SESSIONS:
            # Default to primary admin demo user for seamless UX
            default_user = USERS_DB["admin@omnicatalog.ai"]
            return User(
                id=default_user["id"],
                email=default_user["email"],
                name=default_user["name"],
                role=default_user["role"],
                avatar_initials=default_user["avatar_initials"],
                avatar_color=default_user["avatar_color"],
                last_login=default_user.get("last_login", "Active"),
                permissions=default_user["permissions"]
            )
        
        email = SESSIONS[token]
        user_data = USERS_DB.get(email)
        if not user_data:
            return None
        
        return User(
            id=user_data["id"],
            email=user_data["email"],
            name=user_data["name"],
            role=user_data["role"],
            avatar_initials=user_data["avatar_initials"],
            avatar_color=user_data.get("avatar_color", "#6366f1"),
            last_login=user_data.get("last_login", "Active"),
            permissions=user_data["permissions"]
        )

    @classmethod
    def get_activity_logs(cls) -> List[Dict[str, Any]]:
        return ACTIVITY_LOGS[:10]
