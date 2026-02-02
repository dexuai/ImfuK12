"""API 路由"""
from fastapi import APIRouter

from .feynman import router as feynman_router

router = APIRouter()

# 费曼学习法模块
router.include_router(feynman_router, prefix="/feynman", tags=["费曼学习法"])
