from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional

from dice_engine import DiceEngine

app = FastAPI(title="Dice Roller API")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class RollRequest(BaseModel):
    notation: str = Field(..., description="Dice notation (e.g., 2d6, 1d20+5)")

@app.get("/")
def read_root():
    return {"message": "Dice Roller API is running", "status": "healthy", "version": "1.0.0"}

@app.post("/roll")
def roll_dice(request: RollRequest):
    """
    Rolls dice based on the provided notation string.
    Returns the individual rolls, modifier, and total.
    """
    try:
        result = DiceEngine.roll(request.notation)
        
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
            
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
