from fastapi import FastAPI
import ifcopenshell

app = FastAPI(title="BIM AI Orchestrator")

@app.get("/")
async def root():
    return {"message": "BIM AI Orchestrator is online", "ifcopenshell_version": ifcopenshell.version}

@app.get("/health")
async def health():
    return {"status": "healthy"}
