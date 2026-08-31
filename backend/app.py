
from fastapi import FastAPI
from pydantic import BaseModel

from inference import analyze_complete_code


# --------------------------------------------------
# Create FastAPI application
# --------------------------------------------------

app = FastAPI(
    title="CodeAuth API",
    description="Code authorship detection API",
    version="1.0.0",
)


# --------------------------------------------------
# Request schema
# --------------------------------------------------

class CodeRequest(BaseModel):
    code: str


# --------------------------------------------------
# Health check
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "ok"
    }


# --------------------------------------------------
# Code prediction
# --------------------------------------------------

@app.post("/predict")
def predict_code(request: CodeRequest):

    result = analyze_complete_code(request.code)

    return result

