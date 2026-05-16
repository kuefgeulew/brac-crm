import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import dashboard, ews, clo, ria, audit
from database import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    # RIA TF-IDF and ML pickles load lazily on first API use — keeps startup fast.
    # Set RIA_USE_SEMANTIC=1 before launch only if you need sentence-transformers.
    print("[Startup] Database ready. API accepting requests.")
    yield


app = FastAPI(title="BRAC CRM Platform API", lifespan=lifespan)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(ews.router, prefix="/api/ews", tags=["ews"])
app.include_router(clo.router, prefix="/api/clo", tags=["clo"])
app.include_router(ria.router, prefix="/api/ria", tags=["ria"])
app.include_router(audit.router, prefix="/api/audit", tags=["audit"])


@app.get("/")
def read_root():
    return {"message": "BRAC CRM Platform API is running"}
