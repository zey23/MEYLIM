from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Password for app access
APP_PASSWORD = "2936"

# Models
class LoginRequest(BaseModel):
    password: str

class LoginResponse(BaseModel):
    success: bool
    message: str

class ProductLocation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_code: str
    row: int  # Sıra/Kolon
    shelf: int  # Raf
    side: str  # "left" or "right"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ProductLocationCreate(BaseModel):
    product_code: str
    row: int
    shelf: int
    side: str

class ProductLocationUpdate(BaseModel):
    product_code: Optional[str] = None
    row: Optional[int] = None
    shelf: Optional[int] = None
    side: Optional[str] = None

# Auth endpoint
@api_router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    if request.password == APP_PASSWORD:
        return LoginResponse(success=True, message="Login successful")
    else:
        raise HTTPException(status_code=401, detail="Yanlış şifre / Неверный пароль")

# Product endpoints
@api_router.get("/products", response_model=List[ProductLocation])
async def get_all_products():
    """Get all product locations"""
    products = await db.products.find({}, {"_id": 0}).to_list(10000)
    return products

@api_router.get("/products/search/{product_code}", response_model=List[ProductLocation])
async def search_products(product_code: str):
    """Search products by code - returns all locations for the product"""
    products = await db.products.find(
        {"product_code": {"$regex": f"^{product_code}", "$options": "i"}},
        {"_id": 0}
    ).to_list(1000)
    return products

@api_router.post("/products", response_model=ProductLocation)
async def create_product(product: ProductLocationCreate):
    """Create a new product location"""
    product_dict = product.model_dump()
    product_obj = ProductLocation(**product_dict)
    doc = product_obj.model_dump()
    await db.products.insert_one(doc)
    return product_obj

@api_router.put("/products/{product_id}", response_model=ProductLocation)
async def update_product(product_id: str, update: ProductLocationUpdate):
    """Update a product location"""
    update_dict = {k: v for k, v in update.model_dump().items() if v is not None}
    if not update_dict:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    update_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.products.find_one_and_update(
        {"id": product_id},
        {"$set": update_dict},
        return_document=True
    )
    
    if not result:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Remove MongoDB _id
    result.pop("_id", None)
    return result

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str):
    """Delete a product location"""
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"success": True, "message": "Product deleted"}

@api_router.get("/")
async def root():
    return {"message": "m-склад API"}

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
