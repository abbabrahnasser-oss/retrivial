"""Application HTTP qui expose le moteur RAG existant."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.api.routes import router


app = FastAPI(
    title="Retrivial-AG API",
    version="0.1.0",
    description="API HTTP du moteur RAG Retrivial-AG.",
)

# Vite sert le frontend sur ce port en développement. Les autres origines sont
# intentionnellement exclues afin de ne pas transformer l'API en proxy public.
# Le port 5173 est celui de Vite ; 5174/5175 couvrent un redémarrage sur un
# port libre, et le proxy Vite (/api) évite même le CORS en pratique.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(router, prefix="/api")
