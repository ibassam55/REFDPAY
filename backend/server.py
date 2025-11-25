from fastapi import FastAPI, APIRouter, HTTPException, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import random
import qrcode
import io
import base64
from enum import Enum


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Enums
class RafdStatus(str, Enum):
    active = "active"
    completed = "completed"
    closed = "closed"


class TransactionType(str, Enum):
    transfer = "transfer"
    topup = "topup"
    withdraw = "withdraw"
    contribution = "contribution"


# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str
    name: str
    balance: float = 0.0
    language: str = "ar"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class OTP(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str
    code: str
    expires_at: datetime
    verified: bool = False


class Rafd(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    creator_id: str
    creator_name: str
    name: str
    purpose: Optional[str] = ""  # Optional field
    target_amount: float
    current_amount: float = 0.0
    status: RafdStatus = RafdStatus.active
    hide_contributors: bool = False
    share_link: str
    template: Optional[str] = None  # wedding, trip, event, group, custom
    end_date: Optional[str] = None  # ISO date string (optional for backward compatibility)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    closed_at: Optional[datetime] = None


class Contribution(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    rafd_id: str
    contributor_id: str
    contributor_name: str
    amount: float
    anonymous: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    from_user_id: Optional[str] = None
    to_user_id: Optional[str] = None
    amount: float
    type: TransactionType
    reference_id: Optional[str] = None
    description: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    message: str
    type: str
    read: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class BankAccount(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    bank_name: str
    account_number: str  # IBAN
    account_holder_name: str
    is_default: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# Request/Response Models
class SendOTPRequest(BaseModel):
    phone: str


class VerifyOTPRequest(BaseModel):
    phone: str
    code: str
    name: Optional[str] = None


class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    language: Optional[str] = None


class TopUpRequest(BaseModel):
    amount: float


class WithdrawRequest(BaseModel):
    amount: float
    bank_account_id: str


class SendMoneyRequest(BaseModel):
    to_phone: str
    amount: float


class CreateRafdRequest(BaseModel):
    name: str
    purpose: Optional[str] = ""  # Optional field
    target_amount: float
    hide_contributors: bool = False
    template: Optional[str] = None
    end_date: str  # ISO date string (YYYY-MM-DD)


class ContributeRequest(BaseModel):
    amount: float
    anonymous: bool = False


class AddBankAccountRequest(BaseModel):
    bank_name: str
    account_number: str
    account_holder_name: str
    is_default: bool = False


class UpdateBankAccountRequest(BaseModel):
    bank_name: Optional[str] = None
    account_number: Optional[str] = None
    account_holder_name: Optional[str] = None
    is_default: Optional[bool] = None


# Helper functions
def generate_otp_code():
    return str(random.randint(100000, 999999))


async def get_user_from_token(authorization: str):
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header missing")
    
    # For demo purposes, token is just the user_id
    user_id = authorization.replace("Bearer ", "")
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    return User(**user)


async def create_notification(user_id: str, title: str, message: str, notif_type: str):
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notif_type
    )
    doc = notification.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.notifications.insert_one(doc)


def generate_qr_code(data: str) -> str:
    """Generate QR code and return as base64 string"""
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(data)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Convert to base64
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    
    return f"data:image/png;base64,{img_str}"


# Routes
@api_router.get("/")
async def root():
    return {"message": "Rafda API is running"}


# Auth Routes
@api_router.post("/auth/send-otp")
async def send_otp(request: SendOTPRequest):
    """Send OTP to phone number (simulated)"""
    code = generate_otp_code()
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)
    
    otp = OTP(
        phone=request.phone,
        code=code,
        expires_at=expires_at
    )
    
    doc = otp.model_dump()
    doc['expires_at'] = doc['expires_at'].isoformat()
    
    await db.otps.insert_one(doc)
    
    # In production, send SMS here
    # For demo, return the code
    return {
        "success": True,
        "message": "OTP sent successfully",
        "demo_code": code  # Remove in production
    }


@api_router.post("/auth/verify-otp")
async def verify_otp(request: VerifyOTPRequest):
    """Verify OTP and create/login user"""
    otp = await db.otps.find_one(
        {"phone": request.phone, "code": request.code, "verified": False},
        {"_id": 0},
        sort=[("expires_at", -1)]
    )
    
    if not otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    otp_obj = OTP(**otp)
    if datetime.fromisoformat(otp['expires_at']) < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="OTP expired")
    
    # Mark OTP as verified
    await db.otps.update_one(
        {"id": otp_obj.id},
        {"$set": {"verified": True}}
    )
    
    # Get or create user
    user = await db.users.find_one({"phone": request.phone}, {"_id": 0})
    
    if not user:
        if not request.name:
            raise HTTPException(status_code=400, detail="Name required for new users")
        
        new_user = User(
            phone=request.phone,
            name=request.name
        )
        doc = new_user.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.users.insert_one(doc)
        user = new_user.model_dump()
    
    # Return user data and token (token is just user_id for demo)
    return {
        "success": True,
        "token": user['id'],
        "user": user
    }


@api_router.get("/auth/me")
async def get_current_user(authorization: str = Header(None)):
    """Get current user profile"""
    user = await get_user_from_token(authorization)
    return user


# User/Profile Routes
@api_router.patch("/user/profile")
async def update_profile(
    request: UpdateProfileRequest,
    authorization: str = Header(None)
):
    """Update user profile"""
    user = await get_user_from_token(authorization)
    
    update_data = {}
    if request.name:
        update_data['name'] = request.name
    if request.language:
        update_data['language'] = request.language
    
    if update_data:
        await db.users.update_one(
            {"id": user.id},
            {"$set": update_data}
        )
    
    updated_user = await db.users.find_one({"id": user.id}, {"_id": 0})
    return User(**updated_user)


# Wallet Routes
@api_router.post("/wallet/topup")
async def topup_wallet(
    request: TopUpRequest,
    authorization: str = Header(None)
):
    """Top up wallet (simulated)"""
    user = await get_user_from_token(authorization)
    
    if request.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    
    # Update balance
    new_balance = user.balance + request.amount
    await db.users.update_one(
        {"id": user.id},
        {"$set": {"balance": new_balance}}
    )
    
    # Create transaction
    transaction = Transaction(
        to_user_id=user.id,
        amount=request.amount,
        type=TransactionType.topup,
        description="Wallet top-up"
    )
    doc = transaction.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.transactions.insert_one(doc)
    
    return {
        "success": True,
        "new_balance": new_balance,
        "transaction": transaction
    }


@api_router.post("/wallet/withdraw")
async def withdraw_from_wallet(
    request: WithdrawRequest,
    authorization: str = Header(None)
):
    """Withdraw from wallet (simulated)"""
    user = await get_user_from_token(authorization)
    
    if request.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    
    if user.balance < request.amount:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    # Update balance
    new_balance = user.balance - request.amount
    await db.users.update_one(
        {"id": user.id},
        {"$set": {"balance": new_balance}}
    )
    
    # Create transaction
    transaction = Transaction(
        from_user_id=user.id,
        amount=request.amount,
        type=TransactionType.withdraw,
        description="Wallet withdrawal"
    )
    doc = transaction.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.transactions.insert_one(doc)
    
    return {
        "success": True,
        "new_balance": new_balance,
        "transaction": transaction
    }


@api_router.get("/wallet/balance")
async def get_balance(authorization: str = Header(None)):
    """Get wallet balance"""
    user = await get_user_from_token(authorization)
    return {"balance": user.balance}


@api_router.get("/wallet/transactions")
async def get_transactions(authorization: str = Header(None)):
    """Get transaction history"""
    user = await get_user_from_token(authorization)
    
    transactions = await db.transactions.find(
        {"$or": [{"from_user_id": user.id}, {"to_user_id": user.id}]},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(50)
    
    return transactions


@api_router.get("/dashboard/stats")
async def get_dashboard_stats(authorization: str = Header(None)):
    """Get dashboard statistics"""
    user = await get_user_from_token(authorization)
    
    # Get managed rafds (created by user)
    managed_rafds = await db.rafds.find({"creator_id": user.id}, {"_id": 0}).to_list(1000)
    managed_balance = sum(rafd.get('current_amount', 0) for rafd in managed_rafds)
    managed_count = len(managed_rafds)
    
    # Get participating rafds (contributed by user but not creator)
    contributions = await db.contributions.find({"contributor_id": user.id}, {"_id": 0}).to_list(1000)
    participating_rafd_ids = list(set(c['rafd_id'] for c in contributions))
    
    # Filter out managed rafds from participating
    participating_count = 0
    for rafd_id in participating_rafd_ids:
        rafd = await db.rafds.find_one({"id": rafd_id, "creator_id": {"$ne": user.id}}, {"_id": 0})
        if rafd:
            participating_count += 1
    
    return {
        "my_balance": user.balance,
        "managed_balance": managed_balance,
        "managed_count": managed_count,
        "participating_count": participating_count,
        "total_rafds": managed_count + participating_count
    }


@api_router.get("/rafd/participating")
async def get_participating_rafds(authorization: str = Header(None)):
    """Get rafds where user is a participant (not creator)"""
    user = await get_user_from_token(authorization)
    
    # Get user's contributions
    contributions = await db.contributions.find({"contributor_id": user.id}, {"_id": 0}).to_list(1000)
    participating_rafd_ids = list(set(c['rafd_id'] for c in contributions))
    
    # Get rafd details
    rafds = []
    for rafd_id in participating_rafd_ids:
        rafd = await db.rafds.find_one({"id": rafd_id, "creator_id": {"$ne": user.id}}, {"_id": 0})
        if rafd:
            rafds.append(rafd)
    
    # Sort by created_at
    rafds.sort(key=lambda x: x.get('created_at', ''), reverse=True)
    
    return rafds


# Transfer Routes
@api_router.post("/transfer/send")
async def send_money(
    request: SendMoneyRequest,
    authorization: str = Header(None)
):
    """Send money to another user"""
    sender = await get_user_from_token(authorization)
    
    if request.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    
    if sender.balance < request.amount:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    # Find recipient
    recipient = await db.users.find_one({"phone": request.to_phone}, {"_id": 0})
    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient not found")
    
    recipient_obj = User(**recipient)
    
    if sender.id == recipient_obj.id:
        raise HTTPException(status_code=400, detail="Cannot send to yourself")
    
    # Update balances
    await db.users.update_one(
        {"id": sender.id},
        {"$set": {"balance": sender.balance - request.amount}}
    )
    
    await db.users.update_one(
        {"id": recipient_obj.id},
        {"$set": {"balance": recipient_obj.balance + request.amount}}
    )
    
    # Create transaction
    transaction = Transaction(
        from_user_id=sender.id,
        to_user_id=recipient_obj.id,
        amount=request.amount,
        type=TransactionType.transfer,
        description=f"Transfer to {recipient_obj.name}"
    )
    doc = transaction.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.transactions.insert_one(doc)
    
    # Create notification for recipient
    await create_notification(
        recipient_obj.id,
        "Money Received",
        f"You received {request.amount} SAR from {sender.name}",
        "transfer"
    )
    
    return {
        "success": True,
        "transaction": transaction,
        "new_balance": sender.balance - request.amount
    }


@api_router.get("/user/qr")
async def get_user_qr(authorization: str = Header(None)):
    """Get user's QR code for receiving money"""
    user = await get_user_from_token(authorization)
    
    # Generate QR with user phone
    qr_data = f"rafda://user/{user.phone}"
    qr_image = generate_qr_code(qr_data)
    
    return {
        "phone": user.phone,
        "name": user.name,
        "qr_code": qr_image
    }


# Rafd Routes
@api_router.post("/rafd/create")
async def create_rafd(
    request: CreateRafdRequest,
    authorization: str = Header(None)
):
    """Create a new Rafd"""
    user = await get_user_from_token(authorization)
    
    if request.target_amount <= 0:
        raise HTTPException(status_code=400, detail="Target amount must be positive")
    
    rafd_id = str(uuid.uuid4())
    share_link = f"rafda://rafd/{rafd_id}"
    
    rafd = Rafd(
        id=rafd_id,
        creator_id=user.id,
        creator_name=user.name,
        name=request.name,
        purpose=request.purpose,
        target_amount=request.target_amount,
        hide_contributors=request.hide_contributors,
        share_link=share_link,
        template=request.template,
        end_date=request.end_date
    )
    
    doc = rafd.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.rafds.insert_one(doc)
    
    # Generate QR code
    qr_image = generate_qr_code(share_link)
    
    rafd_dict = rafd.model_dump()
    rafd_dict['qr_code'] = qr_image
    
    return rafd_dict


@api_router.get("/rafd/{rafd_id}")
async def get_rafd(rafd_id: str):
    """Get Rafd details"""
    rafd = await db.rafds.find_one({"id": rafd_id}, {"_id": 0})
    
    if not rafd:
        raise HTTPException(status_code=404, detail="Rafd not found")
    
    # Generate QR code
    qr_image = generate_qr_code(rafd['share_link'])
    rafd['qr_code'] = qr_image
    
    return rafd


@api_router.get("/rafd/my/list")
async def get_my_rafds(authorization: str = Header(None)):
    """Get user's created Rafds"""
    user = await get_user_from_token(authorization)
    
    rafds = await db.rafds.find(
        {"creator_id": user.id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    return rafds


@api_router.post("/rafd/{rafd_id}/contribute")
async def contribute_to_rafd(
    rafd_id: str,
    request: ContributeRequest,
    authorization: str = Header(None)
):
    """Contribute to a Rafd"""
    user = await get_user_from_token(authorization)
    
    if request.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    
    if user.balance < request.amount:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    # Get Rafd
    rafd = await db.rafds.find_one({"id": rafd_id}, {"_id": 0})
    if not rafd:
        raise HTTPException(status_code=404, detail="Rafd not found")
    
    rafd_obj = Rafd(**rafd)
    
    if rafd_obj.status != RafdStatus.active:
        raise HTTPException(status_code=400, detail="Rafd is not active")
    
    # Update user balance
    await db.users.update_one(
        {"id": user.id},
        {"$set": {"balance": user.balance - request.amount}}
    )
    
    # Update Rafd amount
    new_amount = rafd_obj.current_amount + request.amount
    update_data = {"current_amount": new_amount}
    
    # Check if goal reached
    if new_amount >= rafd_obj.target_amount:
        update_data['status'] = RafdStatus.completed.value
    
    await db.rafds.update_one(
        {"id": rafd_id},
        {"$set": update_data}
    )
    
    # Create contribution record
    contribution = Contribution(
        rafd_id=rafd_id,
        contributor_id=user.id,
        contributor_name=user.name,
        amount=request.amount,
        anonymous=request.anonymous
    )
    doc = contribution.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.contributions.insert_one(doc)
    
    # Create transaction
    transaction = Transaction(
        from_user_id=user.id,
        to_user_id=rafd_obj.creator_id,
        amount=request.amount,
        type=TransactionType.contribution,
        reference_id=rafd_id,
        description=f"Contribution to {rafd_obj.name}"
    )
    trans_doc = transaction.model_dump()
    trans_doc['created_at'] = trans_doc['created_at'].isoformat()
    await db.transactions.insert_one(trans_doc)
    
    # Notify creator
    await create_notification(
        rafd_obj.creator_id,
        "New Contribution",
        f"{user.name} contributed {request.amount} SAR to {rafd_obj.name}",
        "contribution"
    )
    
    # If goal reached, notify creator
    if new_amount >= rafd_obj.target_amount:
        await create_notification(
            rafd_obj.creator_id,
            "Goal Reached!",
            f"Your Rafd '{rafd_obj.name}' has reached its goal!",
            "goal_reached"
        )
    
    return {
        "success": True,
        "contribution": contribution,
        "new_balance": user.balance - request.amount
    }


@api_router.get("/rafd/{rafd_id}/contributors")
async def get_rafd_contributors(rafd_id: str):
    """Get Rafd contributors"""
    rafd = await db.rafds.find_one({"id": rafd_id}, {"_id": 0})
    
    if not rafd:
        raise HTTPException(status_code=404, detail="Rafd not found")
    
    contributions = await db.contributions.find(
        {"rafd_id": rafd_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    
    # Hide names if requested
    if rafd['hide_contributors']:
        for contrib in contributions:
            if not contrib.get('anonymous'):
                contrib['contributor_name'] = "Anonymous"
    
    return contributions


@api_router.post("/rafd/{rafd_id}/close")
async def close_rafd(
    rafd_id: str,
    authorization: str = Header(None)
):
    """Close a Rafd and withdraw funds"""
    user = await get_user_from_token(authorization)
    
    rafd = await db.rafds.find_one({"id": rafd_id}, {"_id": 0})
    
    if not rafd:
        raise HTTPException(status_code=404, detail="Rafd not found")
    
    rafd_obj = Rafd(**rafd)
    
    if rafd_obj.creator_id != user.id:
        raise HTTPException(status_code=403, detail="Only creator can close Rafd")
    
    if rafd_obj.status == RafdStatus.closed:
        raise HTTPException(status_code=400, detail="Rafd already closed")
    
    # Update user balance
    new_balance = user.balance + rafd_obj.current_amount
    await db.users.update_one(
        {"id": user.id},
        {"$set": {"balance": new_balance}}
    )
    
    # Close Rafd
    await db.rafds.update_one(
        {"id": rafd_id},
        {"$set": {
            "status": RafdStatus.closed.value,
            "closed_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return {
        "success": True,
        "withdrawn_amount": rafd_obj.current_amount,
        "new_balance": new_balance
    }


class UpdateRafdRequest(BaseModel):
    target_amount: Optional[float] = None
    name: Optional[str] = None
    purpose: Optional[str] = None
    end_date: Optional[str] = None


@api_router.patch("/rafd/{rafd_id}")
async def update_rafd(
    rafd_id: str,
    request: UpdateRafdRequest,
    authorization: str = Header(None)
):
    """Update rafd details (for creator only)"""
    user = await get_user_from_token(authorization)
    
    rafd = await db.rafds.find_one({"id": rafd_id}, {"_id": 0})
    if not rafd:
        raise HTTPException(status_code=404, detail="Rafd not found")
    
    rafd_obj = Rafd(**rafd)
    
    if rafd_obj.creator_id != user.id:
        raise HTTPException(status_code=403, detail="Only creator can update Rafd")
    
    # Build update data
    update_data = {}
    if request.target_amount is not None and request.target_amount > 0:
        update_data['target_amount'] = request.target_amount
        # Update status if goal reached
        if rafd_obj.current_amount >= request.target_amount:
            update_data['status'] = RafdStatus.completed.value
    if request.name:
        update_data['name'] = request.name
    if request.purpose is not None:  # Allow empty string
        update_data['purpose'] = request.purpose
    if request.end_date:
        update_data['end_date'] = request.end_date
    
    if update_data:
        await db.rafds.update_one(
            {"id": rafd_id},
            {"$set": update_data}
        )
    
    return {"success": True}


@api_router.delete("/rafd/{rafd_id}")
async def delete_rafd(
    rafd_id: str,
    authorization: str = Header(None)
):
    """Delete rafd completely (for creator only)"""
    user = await get_user_from_token(authorization)
    
    rafd = await db.rafds.find_one({"id": rafd_id}, {"_id": 0})
    if not rafd:
        raise HTTPException(status_code=404, detail="Rafd not found")
    
    rafd_obj = Rafd(**rafd)
    
    if rafd_obj.creator_id != user.id:
        raise HTTPException(status_code=403, detail="Only creator can delete Rafd")
    
    # Delete all contributions for this rafd
    await db.contributions.delete_many({"rafd_id": rafd_id})
    
    # Delete rafd
    await db.rafds.delete_one({"id": rafd_id})
    
    return {"success": True}


# Manual Contribution Management Routes (for Rafd owners)
class ManualContributionRequest(BaseModel):
    contributor_name: str
    amount: float
    note: Optional[str] = None


@api_router.post("/rafd/{rafd_id}/manual-contribution")
async def add_manual_contribution(
    rafd_id: str,
    request: ManualContributionRequest,
    authorization: str = Header(None)
):
    """Add manual contribution (for non-registered contributors)"""
    user = await get_user_from_token(authorization)
    
    if request.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    
    # Get Rafd
    rafd = await db.rafds.find_one({"id": rafd_id}, {"_id": 0})
    if not rafd:
        raise HTTPException(status_code=404, detail="Rafd not found")
    
    rafd_obj = Rafd(**rafd)
    
    # Only creator can add manual contributions
    if rafd_obj.creator_id != user.id:
        raise HTTPException(status_code=403, detail="Only creator can add manual contributions")
    
    if rafd_obj.status != RafdStatus.active:
        raise HTTPException(status_code=400, detail="Rafd is not active")
    
    # Update Rafd amount
    new_amount = rafd_obj.current_amount + request.amount
    update_data = {"current_amount": new_amount}
    
    # Check if goal reached
    if new_amount >= rafd_obj.target_amount:
        update_data['status'] = RafdStatus.completed.value
    
    await db.rafds.update_one(
        {"id": rafd_id},
        {"$set": update_data}
    )
    
    # Create contribution record (manual, no user_id)
    contribution = Contribution(
        rafd_id=rafd_id,
        contributor_id="manual",  # Special ID for manual contributions
        contributor_name=request.contributor_name,
        amount=request.amount,
        anonymous=False
    )
    doc = contribution.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    if request.note:
        doc['note'] = request.note
    await db.contributions.insert_one(doc)
    
    # If goal reached, notify creator
    if new_amount >= rafd_obj.target_amount:
        await create_notification(
            rafd_obj.creator_id,
            "Goal Reached!",
            f"Your Rafd '{rafd_obj.name}' has reached its goal!",
            "goal_reached"
        )
    
    return {
        "success": True,
        "contribution": contribution
    }


class UpdateContributionRequest(BaseModel):
    contributor_name: Optional[str] = None
    amount: Optional[float] = None


@api_router.patch("/rafd/{rafd_id}/contribution/{contribution_id}")
async def update_contribution(
    rafd_id: str,
    contribution_id: str,
    request: UpdateContributionRequest,
    authorization: str = Header(None)
):
    """Update a contribution (name or amount)"""
    user = await get_user_from_token(authorization)
    
    # Get Rafd
    rafd = await db.rafds.find_one({"id": rafd_id}, {"_id": 0})
    if not rafd:
        raise HTTPException(status_code=404, detail="Rafd not found")
    
    rafd_obj = Rafd(**rafd)
    
    # Only creator can update contributions
    if rafd_obj.creator_id != user.id:
        raise HTTPException(status_code=403, detail="Only creator can update contributions")
    
    # Get contribution
    contribution = await db.contributions.find_one({"id": contribution_id, "rafd_id": rafd_id}, {"_id": 0})
    if not contribution:
        raise HTTPException(status_code=404, detail="Contribution not found")
    
    old_amount = contribution['amount']
    
    # Update contribution
    update_data = {}
    if request.contributor_name:
        update_data['contributor_name'] = request.contributor_name
    if request.amount and request.amount > 0:
        update_data['amount'] = request.amount
        
        # Update rafd total
        amount_diff = request.amount - old_amount
        new_rafd_amount = rafd_obj.current_amount + amount_diff
        
        rafd_update = {"current_amount": new_rafd_amount}
        if new_rafd_amount >= rafd_obj.target_amount:
            rafd_update['status'] = RafdStatus.completed.value
        
        await db.rafds.update_one(
            {"id": rafd_id},
            {"$set": rafd_update}
        )
    
    if update_data:
        await db.contributions.update_one(
            {"id": contribution_id},
            {"$set": update_data}
        )
    
    return {"success": True}


@api_router.delete("/rafd/{rafd_id}/contribution/{contribution_id}")
async def delete_contribution(
    rafd_id: str,
    contribution_id: str,
    authorization: str = Header(None)
):
    """Delete a contribution"""
    user = await get_user_from_token(authorization)
    
    # Get Rafd
    rafd = await db.rafds.find_one({"id": rafd_id}, {"_id": 0})
    if not rafd:
        raise HTTPException(status_code=404, detail="Rafd not found")
    
    rafd_obj = Rafd(**rafd)
    
    # Only creator can delete contributions
    if rafd_obj.creator_id != user.id:
        raise HTTPException(status_code=403, detail="Only creator can delete contributions")
    
    # Get contribution
    contribution = await db.contributions.find_one({"id": contribution_id, "rafd_id": rafd_id}, {"_id": 0})
    if not contribution:
        raise HTTPException(status_code=404, detail="Contribution not found")
    
    # Update rafd total (subtract the contribution)
    new_rafd_amount = rafd_obj.current_amount - contribution['amount']
    await db.rafds.update_one(
        {"id": rafd_id},
        {"$set": {"current_amount": max(0, new_rafd_amount)}}
    )
    
    # Delete contribution
    await db.contributions.delete_one({"id": contribution_id})
    
    return {"success": True}


# Notifications Routes
@api_router.get("/notifications")
async def get_notifications(authorization: str = Header(None)):
    """Get user notifications"""
    user = await get_user_from_token(authorization)
    
    notifications = await db.notifications.find(
        {"user_id": user.id},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(50)
    
    return notifications


@api_router.patch("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    authorization: str = Header(None)
):
    """Mark notification as read"""
    user = await get_user_from_token(authorization)
    
    result = await db.notifications.update_one(
        {"id": notification_id, "user_id": user.id},
        {"$set": {"read": True}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return {"success": True}


# Bank Accounts Routes
@api_router.post("/bank-accounts")
async def add_bank_account(
    request: AddBankAccountRequest,
    authorization: str = Header(None)
):
    """Add a new bank account"""
    user = await get_user_from_token(authorization)
    
    # If this is set as default, unset all other defaults
    if request.is_default:
        await db.bank_accounts.update_many(
            {"user_id": user.id},
            {"$set": {"is_default": False}}
        )
    
    bank_account = BankAccount(
        user_id=user.id,
        bank_name=request.bank_name,
        account_number=request.account_number,
        account_holder_name=request.account_holder_name,
        is_default=request.is_default
    )
    
    doc = bank_account.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.bank_accounts.insert_one(doc)
    
    return bank_account


@api_router.get("/bank-accounts")
async def get_bank_accounts(authorization: str = Header(None)):
    """Get all bank accounts for user"""
    user = await get_user_from_token(authorization)
    
    accounts = await db.bank_accounts.find(
        {"user_id": user.id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(None)
    
    return accounts


@api_router.patch("/bank-accounts/{account_id}")
async def update_bank_account(
    account_id: str,
    request: UpdateBankAccountRequest,
    authorization: str = Header(None)
):
    """Update a bank account"""
    user = await get_user_from_token(authorization)
    
    # Check if account exists and belongs to user
    account = await db.bank_accounts.find_one(
        {"id": account_id, "user_id": user.id},
        {"_id": 0}
    )
    
    if not account:
        raise HTTPException(status_code=404, detail="Bank account not found")
    
    # If setting as default, unset all other defaults
    if request.is_default:
        await db.bank_accounts.update_many(
            {"user_id": user.id},
            {"$set": {"is_default": False}}
        )
    
    # Prepare update data
    update_data = {}
    if request.bank_name is not None:
        update_data["bank_name"] = request.bank_name
    if request.account_number is not None:
        update_data["account_number"] = request.account_number
    if request.account_holder_name is not None:
        update_data["account_holder_name"] = request.account_holder_name
    if request.is_default is not None:
        update_data["is_default"] = request.is_default
    
    if update_data:
        await db.bank_accounts.update_one(
            {"id": account_id},
            {"$set": update_data}
        )
    
    # Return updated account
    updated_account = await db.bank_accounts.find_one(
        {"id": account_id},
        {"_id": 0}
    )
    
    return updated_account


@api_router.delete("/bank-accounts/{account_id}")
async def delete_bank_account(
    account_id: str,
    authorization: str = Header(None)
):
    """Delete a bank account"""
    user = await get_user_from_token(authorization)
    
    result = await db.bank_accounts.delete_one(
        {"id": account_id, "user_id": user.id}
    )
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Bank account not found")
    
    return {"success": True}


# Wallet Withdrawal Route
@api_router.post("/wallet/withdraw")
async def withdraw_from_wallet(
    request: WithdrawRequest,
    authorization: str = Header(None)
):
    """Withdraw money from wallet to bank account"""
    user = await get_user_from_token(authorization)
    
    # Validate amount
    if request.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than 0")
    
    if user.balance < request.amount:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    # Check if bank account exists and belongs to user
    bank_account = await db.bank_accounts.find_one(
        {"id": request.bank_account_id, "user_id": user.id},
        {"_id": 0}
    )
    
    if not bank_account:
        raise HTTPException(status_code=404, detail="Bank account not found")
    
    # Update user balance
    new_balance = user.balance - request.amount
    await db.users.update_one(
        {"id": user.id},
        {"$set": {"balance": new_balance}}
    )
    
    # Create transaction record
    transaction = Transaction(
        from_user_id=user.id,
        to_user_id=None,
        amount=request.amount,
        type=TransactionType.withdraw,
        reference_id=bank_account['id'],
        description=f"سحب إلى {bank_account['bank_name']} - {bank_account['account_number']}"
    )
    
    doc = transaction.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.transactions.insert_one(doc)
    
    # Create notification
    await create_notification(
        user.id,
        "سحب ناجح",
        f"تم سحب {request.amount} ريال إلى حسابك البنكي",
        "withdrawal"
    )
    
    return {
        "success": True,
        "new_balance": new_balance,
        "transaction_id": transaction.id
    }


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
