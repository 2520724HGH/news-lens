from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sqlite3
import re
from datetime import datetime
from urllib.parse import quote

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://2520724hgh.github.io"],
    allow_credentials=True,
    allow_methods=["*"],  # 모든 종류의 요청 방식(GET, POST, OPTIONS 등)을 허용
    allow_headers=["*"],  # 모든 종류의 헤더를 허용
)

def init_db():
    conn = sqlite3.connect("newslens.db")
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            score INTEGER,
            judgment TEXT,
            created_at TEXT
        )
    """)
    conn.commit()
    conn.close()

init_db()

class ArticleRequest(BaseModel):
    text: str

class JudgmentRequest(BaseModel):
    title: str
    score: int
    judgment: str

SENSATIONAL_WORDS = [
    "충격", "경악", "뒤집혔다", "난리", "폭발", "대박", "역대급",
    "초비상", "긴급", "경보", "위험", "급증", "폭증", "붕괴",
    "충격적", "놀라운", "믿기지 않는", "전격", "단독"
]

STAT_PATTERNS = [
    r'\d+%', r'\d+배', r'\d+명', r'\d+억', r'\d+조',
    r'\d+위', r'\d+건', r'\d+회'
]

SOURCE_KEYWORDS = [
    "연구", "조사", "발표", "보고서", "통계", "분석",
    "대학", "기관", "연구팀", "연구원", "교수"
]

OPINION_KEYWORDS = [
    "것으로 보인다", "것 같다", "우려된다", "전망이다",
    "예상된다", "가능성이", "관측된다", "것으로 알려졌다"
]

@app.post("/analyze")
def analyze(req: ArticleRequest):
    text = req.text

    sensational = [w for w in SENSATIONAL_WORDS if w in text]
    sensational_score = min(len(sensational) * 15, 100)

    stats = []
    for pattern in STAT_PATTERNS:
        matches = re.findall(pattern, text)
        stats.extend(matches)
    stats = list(set(stats))

    sources = [w for w in SOURCE_KEYWORDS if w in text]
    evidence_score = min(len(sources) * 20, 100)

    opinions = [w for w in OPINION_KEYWORDS if w in text]

    reliability = max(0, 100 - sensational_score - (20 if len(sources) == 0 else 0))

    sentences = [s.strip() for s in re.split(r'[.!?]', text) if len(s.strip()) > 10]

     # 원자료 검색 링크 생성
    source_links = []
    for stat in stats:
        query = quote(f"{stat} 출처 연구 보고서")
        google_link = f"https://www.google.com/search?q={query}"
        source_links.append({"stat": stat, "link": google_link})

    # 교차 검증 링크 생성
    first_sentence = sentences[0] if sentences else text[:30]
    naver_news_link = f"https://search.naver.com/search.naver?where=news&query={quote(first_sentence)}"
    google_news_link = f"https://www.google.com/search?q={quote(first_sentence)}&tbm=nws"

    return {
        "sensational_words": sensational,
        "sensational_score": sensational_score,
        "stats": stats,
        "sources": sources,
        "evidence_score": evidence_score,
        "opinions": opinions,
        "reliability_score": reliability,
        "sentences": sentences[:5],
        "summary": f"선정적 표현 {len(sensational)}개, 통계 {len(stats)}개, 출처 {len(sources)}개 발견",
        "source_links": source_links,
        "naver_news_link": naver_news_link,
        "google_news_link": google_news_link
    }

@app.post("/judgment")
def save_judgment(req: JudgmentRequest):
    conn = sqlite3.connect("newslens.db")
    cursor = conn.cursor()
    
    # 같은 제목의 기사가 있는지 확인
    cursor.execute("SELECT id FROM history WHERE title = ?", (req.title,))
    existing = cursor.fetchone()
    
    if existing:
        # 있으면 덮어쓰기
        cursor.execute(
            "UPDATE history SET score = ?, judgment = ?, created_at = ? WHERE title = ?",
            (req.score, req.judgment, datetime.now().strftime("%Y-%m-%d %H:%M"), req.title)
        )
    else:
        # 없으면 새로 저장
        cursor.execute(
            "INSERT INTO history (title, score, judgment, created_at) VALUES (?, ?, ?, ?)",
            (req.title, req.score, req.judgment, datetime.now().strftime("%Y-%m-%d %H:%M"))
        )
    
    conn.commit()
    conn.close()
    return {"message": "저장 완료"}

@app.get("/history")
def get_history():
    conn = sqlite3.connect("newslens.db")
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM history ORDER BY id DESC LIMIT 10")
    rows = cursor.fetchall()
    conn.close()
    return [
        {"id": r[0], "title": r[1], "score": r[2], "judgment": r[3], "created_at": r[4]}
        for r in rows
    ]

@app.get("/")
def root():
    return {"message": "뉴스렌즈 API 실행 중!"}
    
# 관리자 비밀번호
ADMIN_PASSWORD = "rlgnsgihun"

class AdminRequest(BaseModel):
    password: str

class DeleteRequest(BaseModel):
    password: str
    id: int

# 관리자 로그인 확인
@app.post("/admin/login")
def admin_login(req: AdminRequest):
    if req.password == ADMIN_PASSWORD:
        return {"success": True}
    return {"success": False}

# 전체 이력 조회 (관리자용)
@app.get("/admin/history")
def admin_history():
    conn = sqlite3.connect("newslens.db")
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM history ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()
    return [
        {"id": r[0], "title": r[1], "score": r[2], "judgment": r[3], "created_at": r[4]}
        for r in rows
    ]

# 개별 삭제
@app.post("/admin/delete")
def delete_history(req: DeleteRequest):
    if req.password != ADMIN_PASSWORD:
        return {"success": False, "message": "비밀번호 오류"}
    conn = sqlite3.connect("newslens.db")
    cursor = conn.cursor()
    cursor.execute("DELETE FROM history WHERE id = ?", (req.id,))
    conn.commit()
    conn.close()
    return {"success": True, "message": "삭제 완료"}

# 전체 초기화
@app.post("/admin/reset")
def reset_history(req: AdminRequest):
    if req.password != ADMIN_PASSWORD:
        return {"success": False, "message": "비밀번호 오류"}
    conn = sqlite3.connect("newslens.db")
    cursor = conn.cursor()
    cursor.execute("DELETE FROM history")
    conn.commit()
    conn.close()
    return {"success": True, "message": "전체 초기화 완료"}