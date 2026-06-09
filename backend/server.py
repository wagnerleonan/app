from fastapi import FastAPI, APIRouter, Query, BackgroundTasks
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import httpx
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Home Office Jobs API")
api_router = APIRouter(prefix="/api")
scheduler = AsyncIOScheduler()

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------

class Job(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    external_id: str
    title: str
    company: str
    company_logo: Optional[str] = None
    url: str
    location: str = "Remote"
    category: str = "Other"
    tags: List[str] = []
    salary: Optional[str] = None
    description: str = ""
    job_type: str = "Full-time"
    source: str
    published_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    scraped_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ScrapeResult(BaseModel):
    total_fetched: int
    new_jobs: int
    sources: List[str]
    scraped_at: str


# ---------------------------------------------------------------------------
# Scrapers
# ---------------------------------------------------------------------------

async def scrape_remotive() -> List[dict]:
    """Fetch remote jobs from Remotive public API."""
    url = "https://remotive.com/api/remote-jobs?limit=100"
    jobs = []
    try:
        async with httpx.AsyncClient(timeout=30) as client_http:
            resp = await client_http.get(url)
            resp.raise_for_status()
            data = resp.json()
            for item in data.get("jobs", []):
                jobs.append({
                    "external_id": f"remotive-{item['id']}",
                    "title": item.get("title", ""),
                    "company": item.get("company_name", ""),
                    "company_logo": item.get("company_logo_url"),
                    "url": item.get("url", ""),
                    "location": item.get("candidate_required_location") or "Worldwide",
                    "category": item.get("category", "Other"),
                    "tags": item.get("tags", []),
                    "salary": item.get("salary"),
                    "description": item.get("description", "")[:500],
                    "job_type": item.get("job_type", "Full-time"),
                    "source": "Remotive",
                    "published_at": item.get("publication_date", datetime.now(timezone.utc).isoformat()),
                })
        logger.info(f"Remotive: fetched {len(jobs)} jobs")
    except Exception as e:
        logger.error(f"Remotive scraper error: {e}")
    return jobs


async def scrape_arbeitnow() -> List[dict]:
    """Fetch remote jobs from Arbeitnow public API."""
    url = "https://www.arbeitnow.com/api/job-board-api"
    jobs = []
    try:
        async with httpx.AsyncClient(timeout=30) as client_http:
            resp = await client_http.get(url)
            resp.raise_for_status()
            data = resp.json()
            for item in data.get("data", []):
                if not item.get("remote"):
                    continue
                jobs.append({
                    "external_id": f"arbeitnow-{item['slug']}",
                    "title": item.get("title", ""),
                    "company": item.get("company_name", ""),
                    "company_logo": item.get("company_logo"),
                    "url": item.get("url", ""),
                    "location": "Remote",
                    "category": item.get("job_types", ["Other"])[0] if item.get("job_types") else "Other",
                    "tags": item.get("tags", []),
                    "salary": None,
                    "description": item.get("description", "")[:500],
                    "job_type": "Remote",
                    "source": "Arbeitnow",
                    "published_at": datetime.fromtimestamp(
                        item.get("created_at", datetime.now().timestamp()), tz=timezone.utc
                    ).isoformat(),
                })
        logger.info(f"Arbeitnow: fetched {len(jobs)} jobs")
    except Exception as e:
        logger.error(f"Arbeitnow scraper error: {e}")
    return jobs


async def scrape_jobicy() -> List[dict]:
    """Fetch remote jobs from Jobicy public API."""
    url = "https://jobicy.com/api/v2/remote-jobs?count=50&geo=worldwide"
    jobs = []
    try:
        async with httpx.AsyncClient(timeout=30) as client_http:
            resp = await client_http.get(url)
            resp.raise_for_status()
            data = resp.json()
            for item in data.get("jobs", []):
                jobs.append({
                    "external_id": f"jobicy-{item['id']}",
                    "title": item.get("jobTitle", ""),
                    "company": item.get("companyName", ""),
                    "company_logo": item.get("companyLogo"),
                    "url": item.get("url", ""),
                    "location": item.get("jobGeo") or "Worldwide",
                    "category": item.get("jobIndustry", ["Other"])[0] if item.get("jobIndustry") else "Other",
                    "tags": item.get("jobType", []),
                    "salary": item.get("annualSalaryMin") and f"${item['annualSalaryMin']}–${item['annualSalaryMax']}",
                    "description": item.get("jobDescription", "")[:500],
                    "job_type": item.get("jobType", ["Full-time"])[0] if item.get("jobType") else "Full-time",
                    "source": "Jobicy",
                    "published_at": item.get("pubDate", datetime.now(timezone.utc).isoformat()),
                })
        logger.info(f"Jobicy: fetched {len(jobs)} jobs")
    except Exception as e:
        logger.error(f"Jobicy scraper error: {e}")
    return jobs


async def run_scraper() -> ScrapeResult:
    """Run all scrapers, deduplicate and persist new jobs."""
    logger.info("Starting daily job scrape...")
    all_jobs = []

    remotive_jobs, arbeitnow_jobs, jobicy_jobs = (
        await scrape_remotive(),
        await scrape_arbeitnow(),
        await scrape_jobicy(),
    )

    all_jobs.extend(remotive_jobs)
    all_jobs.extend(arbeitnow_jobs)
    all_jobs.extend(jobicy_jobs)

    new_count = 0
    for job_data in all_jobs:
        existing = await db.jobs.find_one({"external_id": job_data["external_id"]}, {"_id": 0})
        if existing:
            continue
        job_obj = Job(**job_data)
        doc = job_obj.model_dump()
        doc["published_at"] = doc["published_at"].isoformat() if isinstance(doc["published_at"], datetime) else doc["published_at"]
        doc["scraped_at"] = doc["scraped_at"].isoformat()
        await db.jobs.insert_one(doc)
        new_count += 1

    result = ScrapeResult(
        total_fetched=len(all_jobs),
        new_jobs=new_count,
        sources=["Remotive", "Arbeitnow", "Jobicy"],
        scraped_at=datetime.now(timezone.utc).isoformat(),
    )
    logger.info(f"Scrape done — {new_count} new jobs saved (total fetched: {len(all_jobs)})")
    return result


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@api_router.get("/")
async def root():
    return {"message": "Home Office Jobs API"}


@api_router.get("/jobs", response_model=dict)
async def list_jobs(
    search: Optional[str] = Query(None, description="Search in title/company"),
    category: Optional[str] = Query(None),
    source: Optional[str] = Query(None),
    job_type: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
):
    query: dict = {}
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"company": {"$regex": search, "$options": "i"}},
        ]
    if category and category != "all":
        query["category"] = {"$regex": category, "$options": "i"}
    if source and source != "all":
        query["source"] = source
    if job_type and job_type != "all":
        query["job_type"] = {"$regex": job_type, "$options": "i"}

    total = await db.jobs.count_documents(query)
    skip = (page - 1) * limit
    cursor = db.jobs.find(query, {"_id": 0}).sort("scraped_at", -1).skip(skip).limit(limit)
    jobs = await cursor.to_list(limit)

    return {
        "jobs": jobs,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit,
    }


@api_router.get("/jobs/categories")
async def list_categories():
    categories = await db.jobs.distinct("category")
    return {"categories": sorted([c for c in categories if c])}


@api_router.get("/jobs/sources")
async def list_sources():
    sources = await db.jobs.distinct("source")
    return {"sources": sorted([s for s in sources if s])}


@api_router.get("/jobs/stats")
async def get_stats():
    total = await db.jobs.count_documents({})
    by_source = {}
    for source in ["Remotive", "Arbeitnow", "Jobicy"]:
        by_source[source] = await db.jobs.count_documents({"source": source})
    last_job = await db.jobs.find_one({}, {"_id": 0, "scraped_at": 1}, sort=[("scraped_at", -1)])
    return {
        "total_jobs": total,
        "by_source": by_source,
        "last_scraped_at": last_job["scraped_at"] if last_job else None,
    }


@api_router.post("/jobs/scrape", response_model=ScrapeResult)
async def trigger_scrape(background_tasks: BackgroundTasks):
    """Manually trigger a job scrape."""
    result = await run_scraper()
    return result


# ---------------------------------------------------------------------------
# App lifecycle
# ---------------------------------------------------------------------------

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    # Create index on external_id for deduplication
    await db.jobs.create_index("external_id", unique=True)
    await db.jobs.create_index([("scraped_at", -1)])
    await db.jobs.create_index("source")
    await db.jobs.create_index("category")

    # Schedule daily scrape at 6am UTC
    scheduler.add_job(run_scraper, CronTrigger(hour=6, minute=0), id="daily_scrape", replace_existing=True)
    scheduler.start()
    logger.info("Scheduler started — daily scrape at 06:00 UTC")

    # Run an initial scrape if DB is empty
    count = await db.jobs.count_documents({})
    if count == 0:
        logger.info("No jobs in DB — running initial scrape...")
        await run_scraper()


@app.on_event("shutdown")
async def shutdown():
    scheduler.shutdown()
    client.close()
