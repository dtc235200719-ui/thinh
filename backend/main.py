from __future__ import annotations

import hashlib
import hmac
import json
import re
import secrets
import time
from pathlib import Path
from typing import Any, Literal

import uvicorn
import os
from dotenv import load_dotenv
from google import genai
from google.genai import types

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")
DATA_DIR = BASE_DIR / ".data"
AUTH_FILE = DATA_DIR / "auth_users.json"
PROFILES_FILE = DATA_DIR / "profiles.json"
CANDIDATES_FILE = DATA_DIR / "candidates.json"
JOBS_FILE = DATA_DIR / "jobs.json"

app = FastAPI(title="BuddyCV Backend")

app.add_middleware(
    CORSMiddleware,
allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://127.0.0.1:8000", "http://localhost:8000"],    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DEFAULT_CANDIDATES: list[dict[str, Any]] = [
    {
        "id": "cand-1",
        "name": "Nguyễn Minh Anh",
        "email": "minhanh.dev@gmail.com",
        "school": "ĐH Công nghệ Thông tin – ĐHQG TP.HCM",
        "jobTitle": "Frontend React",
        "aiScore": 91,
        "status": "accepted",
    },
    {
        "id": "cand-2",
        "name": "Trần Quốc Bảo",
        "email": "quocbao.kt@gmail.com",
        "school": "ĐH Bách Khoa Hà Nội",
        "jobTitle": "Backend Java/API",
        "aiScore": 86,
        "status": "interview",
    },
    {
        "id": "cand-3",
        "name": "Lê Hoàng Yến",
        "email": "hoangyen.data@gmail.com",
        "school": "ĐH Khoa học Tự nhiên",
        "jobTitle": "Data Analyst",
        "aiScore": 82,
        "status": "interview",
    },
    {
        "id": "cand-4",
        "name": "Phạm Đức Huy",
        "email": "duchuy.fe@gmail.com",
        "school": "ĐH FPT Hà Nội",
        "jobTitle": "Frontend React",
        "aiScore": 78,
        "status": "pending",
    },
    {
        "id": "cand-5",
        "name": "Vũ Thu Trang",
        "email": "thutrang.ictu@gmail.com",
        "school": "ĐH CNTT & Truyền thông Thái Nguyên",
        "jobTitle": "Data Analyst",
        "aiScore": 88,
        "status": "pending",
    },
    {
        "id": "cand-6",
        "name": "Đỗ Gia Khánh",
        "email": "giakhanh.be@gmail.com",
        "school": "Học viện Công nghệ Bưu chính Viễn thông",
        "jobTitle": "Backend Java/API",
        "aiScore": 64,
        "status": "rejected",
    },
    {
        "id": "cand-7",
        "name": "Hoàng Ngọc Linh",
        "email": "ngoclinh.fe@gmail.com",
        "school": "ĐH Công nghiệp Hà Nội",
        "jobTitle": "Frontend React",
        "aiScore": 74,
        "status": "pending",
    },
    {
        "id": "cand-8",
        "name": "Bùi Thanh Tùng",
        "email": "thanhtung.da@gmail.com",
        "school": "ĐH Kinh tế Quốc dân",
        "jobTitle": "Data Analyst",
        "aiScore": 93,
        "status": "accepted",
    },
]

DEFAULT_JOBS: list[dict[str, Any]] = [
    {
        "id": "job-fpt-fe",
        "title": "Thực tập sinh Frontend Developer (React)",
        "company": "FPT Software",
        "city": "Hà Nội",
        "mode": "Hybrid",
        "level": "Thực tập sinh",
        "salary": "6 – 8 triệu/tháng",
        "skills": ["React", "TypeScript", "Tailwind CSS"],
        "createdAt": 1766990000,
    },
    {
        "id": "job-momo-be",
        "title": "Fresher Backend Engineer (Java / API)",
        "company": "MoMo",
        "city": "TP. Hồ Chí Minh",
        "mode": "Onsite",
        "level": "Nhân viên chính thức",
        "salary": "12 – 16 triệu/tháng",
        "skills": ["Java", "SQL", "REST API"],
        "createdAt": 1766980000,
    },
    {
        "id": "job-vng-da",
        "title": "Thực tập sinh Data Analyst (SQL / Python)",
        "company": "VNG Corporation",
        "city": "TP. Hồ Chí Minh",
        "mode": "Hybrid",
        "level": "Thực tập sinh",
        "salary": "7 – 10 triệu/tháng",
        "skills": ["SQL", "Python", "Recharts"],
        "createdAt": 1766970000,
    },
]


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def save_json(path: Path, data: Any) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def normalize_email(email: str) -> str:
    return email.strip().lower()


def is_valid_email(email: str) -> bool:
    return 5 <= len(email) <= 160 and bool(re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email))


def hash_password(plain: str) -> str:
    salt_hex = secrets.token_hex(16)
    derived = hashlib.scrypt(
        plain.encode("utf-8"),
        salt=salt_hex.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
        maxmem=32 * 1024 * 1024,
        dklen=64,
    )
    return f"{salt_hex}:{derived.hex()}"


def verify_password(plain: str, stored: str) -> bool:
    if ":" not in stored:
        return False
    salt_hex, expected_hex = stored.split(":", 1)
    try:
        derived = hashlib.scrypt(
            plain.encode("utf-8"),
            salt=salt_hex.encode("utf-8"),
            n=16384,
            r=8,
            p=1,
            maxmem=32 * 1024 * 1024,
            dklen=64,
        )
        expected = bytes.fromhex(expected_hex)
        return len(expected) == len(derived) and hmac.compare_digest(expected, derived)
    except Exception:
        return False


class RegisterPayload(BaseModel):
    fullName: str
    email: str
    password: str


class LoginPayload(BaseModel):
    email: str
    password: str


class ProfilePayload(BaseModel):
    fullName: str
    email: str
    school: str = ""
    major: str = ""
    year: str = "Năm 4"
    gpa: str = ""
    targetRole: str = ""
    summary: str = ""
    projectNote: str = ""
    skills: list[str] = []


class CandidateStatusPayload(BaseModel):
    status: Literal["pending", "interview", "accepted", "rejected"]


class JobCreatePayload(BaseModel):
    title: str
    company: str
    city: str
    mode: str = "Hybrid"
    level: str = "Thực tập sinh"
    salary: str
    skills: list[str] = []
    address: str = ""
    quantity: int = 1
    deadline: str = ""
    description: str = ""
    requirements: str = ""
    benefits: str = ""
@app.get("/api/health")
def health():
    users = load_json(AUTH_FILE, {})
    return {
        "ok": True,
        "service": "BuddyCV FastAPI",
        "usersCount": len(users),
    }


@app.post("/api/auth/register")
def register(payload: RegisterPayload):
    full_name = payload.fullName.strip()
    email = normalize_email(payload.email)
    password = payload.password

    if len(full_name) < 2:
        raise HTTPException(status_code=400, detail="Vui lòng nhập họ và tên hợp lệ.")
    if not is_valid_email(email):
        raise HTTPException(status_code=400, detail="Email chưa đúng định dạng.")
    if len(password) < 8:
        raise HTTPException(status_code=400, detail="Mật khẩu phải có ít nhất 8 ký tự.")

    users = load_json(AUTH_FILE, {})
    if email in users:
        raise HTTPException(status_code=409, detail="Email này đã được đăng ký rồi.")

    users[email] = {
        "fullName": full_name,
        "email": email,
        "role": "student",
        "passwordHash": hash_password(password),
        "createdAt": int(time.time()),
    }
    save_json(AUTH_FILE, users)
    return {"ok": True, "user": {"fullName": full_name, "email": email, "role": "student"}}


@app.post("/api/auth/login")
def login(payload: LoginPayload):
    email = normalize_email(payload.email)
    users = load_json(AUTH_FILE, {})
    record = users.get(email)

    if not record or not verify_password(payload.password, record.get("passwordHash", "")):
        raise HTTPException(status_code=401, detail="Email hoặc mật khẩu chưa đúng.")

    return {
        "ok": True,
        "user": {
            "fullName": record["fullName"],
            "email": record["email"],
            "role": record.get("role", "student"),
        },
    }


@app.get("/api/profiles/{email}")
def get_profile(email: str):
    key = normalize_email(email)
    profiles = load_json(PROFILES_FILE, {})
    return {"ok": True, "profile": profiles.get(key)}


@app.put("/api/profiles/{email}")
def save_profile(email: str, payload: ProfilePayload):
    key = normalize_email(email)
    if not is_valid_email(key):
        raise HTTPException(status_code=400, detail="Email hồ sơ chưa hợp lệ.")
    profiles = load_json(PROFILES_FILE, {})
    data = payload.model_dump()
    data["email"] = key
    data["updatedAt"] = int(time.time())
    profiles[key] = data
    save_json(PROFILES_FILE, profiles)
    return {"ok": True, "profile": data}


@app.get("/api/candidates")
def list_candidates():
    if not CANDIDATES_FILE.exists():
        save_json(CANDIDATES_FILE, DEFAULT_CANDIDATES)
        return {"ok": True, "candidates": DEFAULT_CANDIDATES}
    return {"ok": True, "candidates": load_json(CANDIDATES_FILE, DEFAULT_CANDIDATES)}


@app.patch("/api/candidates/{cand_id}")
def update_candidate_status(cand_id: str, payload: CandidateStatusPayload):
    candidates = load_json(CANDIDATES_FILE, DEFAULT_CANDIDATES)
    updated = None
    for item in candidates:
        if item.get("id") == cand_id:
            item["status"] = payload.status
            updated = item
            break
    if updated is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy ứng viên.")
    save_json(CANDIDATES_FILE, candidates)
    return {"ok": True, "candidate": updated}


@app.get("/api/jobs")
def list_jobs():
    if not JOBS_FILE.exists():
        save_json(JOBS_FILE, DEFAULT_JOBS)
        return {"ok": True, "jobs": DEFAULT_JOBS}
    return {"ok": True, "jobs": load_json(JOBS_FILE, DEFAULT_JOBS)}


@app.post("/api/jobs")
def create_job(payload: JobCreatePayload):
    title = payload.title.strip()
    company = payload.company.strip()
    if len(title) < 3 or len(company) < 2:
        raise HTTPException(status_code=400, detail="Vui lòng nhập đủ tên vị trí và công ty.")
    jobs = load_json(JOBS_FILE, DEFAULT_JOBS)
    new_job = {
            "id": f"job-{secrets.token_hex(4)}",
            "title": title,
            "company": company,
            "city": payload.city.strip() or "Hà Nội",
            "mode": payload.mode.strip() or "Hybrid",
            "level": payload.level.strip() or "Thực tập sinh",
            "salary": payload.salary.strip() or "Thỏa thuận",
            "skills": [s.strip() for s in payload.skills if s.strip()],
            "address": payload.address.strip(),
            "quantity": max(1, payload.quantity),
            "deadline": payload.deadline.strip(),
            "description": payload.description.strip(),
            "requirements": payload.requirements.strip(),
            "benefits": payload.benefits.strip(),
            "createdAt": int(time.time()),
        }
    jobs.insert(0, new_job)
    save_json(JOBS_FILE, jobs)
    return {"ok": True, "job": new_job}


@app.delete("/api/jobs/{job_id}")
def delete_job(job_id: str):
    jobs = load_json(JOBS_FILE, DEFAULT_JOBS)
    next_jobs = [j for j in jobs if j.get("id") != job_id]
    if len(next_jobs) == len(jobs):
        raise HTTPException(status_code=404, detail="Không tìm thấy tin tuyển dụng.")
    save_json(JOBS_FILE, next_jobs)
    return {"ok": True}
class AIScorePayload(BaseModel):
    jobTitle: str
    company: str = ""
    skills: list[str] = []
    cvText: str


class AIScoreSchema(BaseModel):
    overallScore: int
    summary: str
    matchedSkills: list[str]
    missingSkills: list[str]
    strengths: list[str]
    improvements: list[str]


@app.post("/api/ai/score-cv")
def ai_score_cv(payload: AIScorePayload):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "DAN_API_KEY_CUA_BAN_VAO_DAY":
        raise HTTPException(
            status_code=500,
            detail="Chưa cấu hình GEMINI_API_KEY hợp lệ trong file .env ở thư mục gốc D:\\BuddyCV.",
        )

    cv_text = payload.cvText.strip()
    if len(cv_text) < 30:
        raise HTTPException(status_code=400, detail="Vui lòng dán nội dung CV tối thiểu 30 ký tự.")

    model_id = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
    skills_str = ", ".join(payload.skills) if payload.skills else "theo tiêu chuẩn vị trí"

    prompt = f"""Hãy đánh giá CV sinh viên sau dựa trên vị trí tuyển dụng bằng tiếng Việt tự nhiên, khách quan.
- Vị trí: {payload.jobTitle}
- Công ty: {payload.company}
- Kỹ năng ưu tiên: {skills_str}

=== NỘI DUNG CV ===
{cv_text[:15000]}

Yêu cầu: chỉ dựa trên thông tin có trong CV, không bịa kỹ năng, chấm điểm overallScore từ 0 đến 100."""

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=model_id,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction="Bạn là chuyên gia tuyển dụng kỹ thuật tại Việt Nam. Hãy chấm điểm CV khách quan và trả về đúng JSON schema.",
                response_mime_type="application/json",
                response_schema=AIScoreSchema,
            ),
        )
        parsed = response.parsed or AIScoreSchema.model_validate_json(response.text)
        result = parsed.model_dump()
        result["overallScore"] = max(0, min(100, int(result["overallScore"])))
        return {"ok": True, "result": result, "model": model_id}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Lỗi gọi Gemini API: {exc}")
DIST_DIR = BASE_DIR / "dist"
class ApplicationPayload(BaseModel):
    name: str
    email: str
    school: str = "Sinh viên BuddyCV"
    jobTitle: str
    aiScore: int = 75


@app.post("/api/applications")
def submit_application(payload: ApplicationPayload):
    name = payload.name.strip()
    email = normalize_email(payload.email)
    job_title = payload.jobTitle.strip()

    if len(name) < 2 or not is_valid_email(email) or not job_title:
        raise HTTPException(status_code=400, detail="Vui lòng nhập đầy đủ họ tên và email hợp lệ.")

    candidates = load_json(CANDIDATES_FILE, DEFAULT_CANDIDATES)
    duplicate = any(
        normalize_email(c.get("email", "")) == email and c.get("jobTitle", "") == job_title
        for c in candidates
    )
    if duplicate:
        raise HTTPException(status_code=409, detail="Bạn đã nộp CV cho vị trí này rồi.")

    new_candidate = {
        "id": f"cand-{secrets.token_hex(4)}",
        "name": name,
        "email": email,
        "school": payload.school.strip() or "Sinh viên BuddyCV",
        "jobTitle": job_title,
        "aiScore": max(0, min(100, int(payload.aiScore))),
        "status": "pending",
    }
    candidates.insert(0, new_candidate)
    save_json(CANDIDATES_FILE, candidates)
    return {"ok": True, "candidate": new_candidate}

@app.get("/{full_path:path}")
def serve_frontend(full_path: str):
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Không tìm thấy API.")
    if not DIST_DIR.exists():
        raise HTTPException(
            status_code=503,
            detail="Chưa có thư mục dist/. Hãy chạy lệnh npx vite build trước.",
        )
    candidate = (DIST_DIR / full_path).resolve()
    dist_root = DIST_DIR.resolve()
    if full_path and candidate.is_file() and candidate.is_relative_to(dist_root):
        return FileResponse(candidate)
    return FileResponse(DIST_DIR / "index.html")

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)