from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException
import traceback

from dotenv import load_dotenv
load_dotenv() # Load environment variables from .env

from app.database.database import engine, Base
from app.api.api import router as api_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Wildfire Spread Predictor API",
    description="API for disaster management platform.",
    version="1.0.0",
)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "Internal Server Error",
            "details": "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
        }
    )

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": str(exc.detail),
            "details": None
        }
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "error": "Validation Error",
            "details": str(exc.errors())
        }
    )


# Only one prefix here, the api router itself has no prefix
app.include_router(api_router, prefix="/api")

@app.get("/health")
def health_check():
    from app.services.predictor import predictor
    return {
        "status": "healthy",
        "model_loaded": predictor.is_trained,
        "database": "connected",
        "api": "running"
    }

@app.get("/")
def read_root():
    return {"message": "Welcome to the Wildfire Spread Predictor API"}

# Hard reload trigger: 3
