from fastapi import APIRouter

from app.api.v1 import ai_copilot, attachments, audit_logs, auth, complaints, dashboard

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(complaints.router)
api_router.include_router(ai_copilot.router)
api_router.include_router(attachments.router)
api_router.include_router(dashboard.router)
api_router.include_router(audit_logs.router)
