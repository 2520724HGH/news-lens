import React, { useState, useEffect } from 'react';
import './App.css';
import Admin from './Admin';

function App() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [judgment, setJudgment] = useState('');
  const [history, setHistory] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('https://news-lens-production-1d21.up.railway.app/history');
      const data = await res.json();
      setHistory(data);
    } catch (e) {
      console.log('이력 불러오기 실패');
    }
  };

  const analyzeArticle = async () => {
    if (!text.trim()) {
      alert('기사 내용을 입력해주세요!');
      return;
    }
    setLoading(true);
    setResult(null);
    setJudgment('');
    try {
      const res = await fetch('https://news-lens-production-1d21.up.railway.app/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      alert('서버 연결 실패! 백엔드가 실행 중인지 확인해주세요.');
    }
    setLoading(false);
  };

  const saveJudgment = async (judge) => {
    setJudgment(judge);
    try {
      await fetch('https://news-lens-production-1d21.up.railway.app/judgment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: text.slice(0, 30) + '...',
          score: result.reliability_score,
          judgment: judge,
        }),
      });
      fetchHistory();
    } catch (e) {
      console.log('저장 실패');
    }
  };

  const getScoreColor = (score) => {
    if (score >= 70) return '#2f9e44';
    if (score >= 40) return '#e67700';
    return '#c92a2a';
  };

  const getScoreText = (score) => {
    if (score >= 70) return '신뢰도 높음';
    if (score >= 40) return '주의 필요';
    return '신뢰도 낮음';
  };

  if (isAdmin) return <Admin onBack={() => setIsAdmin(false)} />;

  return (
    <div>
      {/* 헤더 */}
      <header className="header">
        <span className="header-logo">뉴스<span>렌즈</span></span>
        <span className="header-badge badge-beta">BETA</span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>디지털 리터러시 훈련 플랫폼</span>
          <button className="btn btn-outline btn-sm" onClick={() => setIsAdmin(true)}>관리자</button>
        </div>
      </header>

      <main className="main">
        {/* 히어로 */}
        <div className="hero">
          <h1>뉴스를<br />제대로 읽는 법</h1>
          <p>기사의 선정적 표현, 출처, 통계를 분석하고<br />스스로 신뢰도를 판단해보세요.</p>
        </div>

        {/* STEP 1 입력 */}
        <div className="card">
          <div className="card-header">
            <span className="step-label">STEP 1</span>
            <span className="card-title">기사 입력</span>
          </div>
          <textarea
            className="textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="분석할 기사 본문을 붙여넣으세요..."
          />
          <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
            <button className="btn btn-primary" onClick={analyzeArticle}>분석 시작</button>
            <button className="btn btn-outline" onClick={() => { setText(''); setResult(null); setJudgment(''); }}>초기화</button>
          </div>
        </div>

        {/* 로딩 */}
        {loading && (
          <div className="loading">
            <div className="spinner" />
            분석 중입니다...
          </div>
        )}

        {/* 결과 */}
        {result && (
          <>
            {/* STEP 2 분석 결과 */}
            <div className="card">
              <div className="card-header">
                <span className="step-label">STEP 2</span>
                <span className="card-title">분석 결과</span>
              </div>

              {/* 선정적 표현 */}
              <div style={{ marginBottom: '20px' }}>
                <div className="section-label">선정적 표현</div>
                {result.sensational_words.length > 0 ? (
                  result.sensational_words.map((w, i) => (
                    <span key={i} className="tag tag-sensational">{w}</span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.875rem', color: 'var(--success)' }}>선정적 표현 없음</span>
                )}
              </div>

              <div className="divider" />

              {/* 통계/수치 */}
              <div style={{ marginBottom: '20px' }}>
                <div className="section-label">수치 / 통계</div>
                {result.stats.length > 0 ? (
                  result.stats.map((s, i) => (
                    <span key={i} className="tag tag-stat">{s}</span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>수치 없음</span>
                )}
              </div>

              <div className="divider" />

              {/* 출처 */}
              <div style={{ marginBottom: '20px' }}>
                <div className="section-label">출처 키워드</div>
                {result.sources.length > 0 ? (
                  result.sources.map((s, i) => (
                    <span key={i} className="tag tag-source">{s}</span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.875rem', color: 'var(--danger)' }}>출처 키워드 없음</span>
                )}
              </div>

              <div className="divider" />

              {/* 의견 */}
              <div>
                <div className="section-label">의견 / 추측 표현</div>
                {result.opinions.length > 0 ? (
                  result.opinions.map((o, i) => (
                    <span key={i} className="tag tag-opinion">{o}</span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>의견 표현 없음</span>
                )}
              </div>
            </div>
            {/* STEP 3 원자료 찾기 */}
            <div className="card">
              <div className="card-header">
                <span className="step-label">STEP 3</span>
                <span className="card-title">원자료 찾기</span>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '16px' }}>
                기사에서 발견된 수치의 원출처를 직접 확인해보세요.
              </p>
              {result.source_links.length > 0 ? (
                result.source_links.map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--gray-100)' }}>
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-800)' }}>{item.stat} 관련 원자료</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)', marginTop: '2px' }}>구글에서 출처 검색</div>
                    </div>
                    <a href={item.link} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                      검색하기
                    </a>
                  </div>
                ))
              ) : (
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-400)' }}>수치가 발견되지 않았습니다.</p>
              )}
            </div>

            {/* STEP 4 교차 검증 */}
            <div className="card">
              <div className="card-header">
                <span className="step-label">STEP 4</span>
                <span className="card-title">교차 검증</span>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '16px' }}>
                다른 언론사에서는 같은 사건을 어떻게 보도했는지 확인해보세요.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <a href={result.naver_news_link} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)', textDecoration: 'none' }}>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-800)' }}>네이버 뉴스 검색</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)', marginTop: '2px' }}>동일 주제 다른 언론사 보도 확인</div>
                  </div>
                  <span className="btn btn-outline btn-sm">검색하기</span>
                </a>
                <a href={result.google_news_link} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)', textDecoration: 'none' }}>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-800)' }}>구글 뉴스 검색</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)', marginTop: '2px' }}>해외 언론사 보도까지 확인</div>
                  </div>
                  <span className="btn btn-outline btn-sm">검색하기</span>
                </a>
              </div>
            </div>
            {/* STEP 3 신뢰도 점수 */}
            <div className="card">
              <div className="card-header">
                <span className="step-label">STEP 3</span>
                <span className="card-title">신뢰도 점수</span>
              </div>

              <div className="score-grid">
                <div className="score-box">
                  <div className="score-label">신뢰도</div>
                  <div className="score-value" style={{ color: getScoreColor(result.reliability_score) }}>
                    {result.reliability_score}
                  </div>
                  <div className="score-bar-wrap">
                    <div className="score-bar" style={{ width: `${result.reliability_score}%`, background: getScoreColor(result.reliability_score) }} />
                  </div>
                </div>

                <div className="score-box">
                  <div className="score-label">근거 공개</div>
                  <div className="score-value" style={{ color: getScoreColor(result.evidence_score) }}>
                    {result.evidence_score}
                  </div>
                  <div className="score-bar-wrap">
                    <div className="score-bar" style={{ width: `${result.evidence_score}%`, background: getScoreColor(result.evidence_score) }} />
                  </div>
                </div>

                <div className="score-box">
                  <div className="score-label">선정성</div>
                  <div className="score-value" style={{ color: getScoreColor(100 - result.sensational_score) }}>
                    {result.sensational_score}
                  </div>
                  <div className="score-bar-wrap">
                    <div className="score-bar" style={{ width: `${result.sensational_score}%`, background: '#c92a2a' }} />
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '16px', padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-200)' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gray-500)', letterSpacing: '0.5px', marginBottom: '6px' }}>종합 평가</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: getScoreColor(result.reliability_score), marginBottom: '4px' }}>
                  {getScoreText(result.reliability_score)}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>{result.summary}</div>
              </div>
            </div>

            {/* STEP 4 나의 판단 */}
            <div className="card">
              <div className="card-header">
                <span className="step-label">STEP 4</span>
                <span className="card-title">나의 판단</span>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                분석 결과를 바탕으로 이 기사를 어떻게 평가하시나요?
              </p>
              <div className="judge-group">
                {[
                  { label: '신뢰할 수 있음', value: 'reliable' },
                  { label: '판단 보류', value: 'unsure' },
                  { label: '신뢰하기 어려움', value: 'unreliable' },
                ].map((btn) => (
                  <button
                    key={btn.value}
                    className={`judge-btn ${judgment === btn.value ? `active-${btn.value}` : ''}`}
                    onClick={() => saveJudgment(btn.value)}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
              {judgment && (
                <div style={{ marginTop: '12px', fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                  판단이 저장되었습니다.
                </div>
              )}
            </div>
          </>
        )}

        {/* STEP 5 분석 이력 */}
        <div className="card">
          <div className="card-header">
            <span className="step-label">STEP 5</span>
            <span className="card-title">분석 이력</span>
          </div>
          {history.length > 0 ? (
            history.map((item) => (
              <div key={item.id} className="history-item">
                <div style={{ flex: 1 }}>
                  <div className="history-title">{item.title}</div>
                  <div className="history-meta">{item.created_at} · 신뢰도 {item.score}점</div>
                </div>
                <span className="tag" style={{
                  background: item.judgment === 'reliable' ? 'var(--success-light)' : item.judgment === 'unreliable' ? 'var(--danger-light)' : 'var(--warning-light)',
                  color: item.judgment === 'reliable' ? 'var(--success)' : item.judgment === 'unreliable' ? 'var(--danger)' : 'var(--warning)',
                }}>
                  {item.judgment === 'reliable' ? '신뢰' : item.judgment === 'unreliable' ? '불신' : '보류'}
                </span>
              </div>
            ))
          ) : (
            <p style={{ fontSize: '0.875rem', color: 'var(--gray-400)', textAlign: 'center', padding: '24px 0' }}>
              아직 분석 이력이 없습니다.
            </p>
          )}
        </div>

      </main>
    </div>
  );
}

export default App;