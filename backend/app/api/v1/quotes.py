from fastapi import APIRouter, Response
from pydantic import BaseModel

from app.services.quote_service import quote_of_the_day

router = APIRouter(prefix="/quotes", tags=["quotes"])


class QuoteResponse(BaseModel):
    text: str
    author: str
    source: str
    source_url: str | None = None


# Plain `def`: FastAPI runs it in a worker thread, so the (rare) outbound HTTP call never
# blocks the event loop. Public on purpose - the landing page can show it too.
@router.get("/today", response_model=QuoteResponse)
def get_quote_of_the_day(response: Response):
    response.headers["Cache-Control"] = "public, max-age=3600"
    return quote_of_the_day().to_dict()
