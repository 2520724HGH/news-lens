import React, { useState, useEffect } from 'react';

function Admin({ onBack }) {
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // 로그인
  const handleLogin = async () => {
    try {
      const res = await fetch('https://news-lens-production-1d21.up.railway.app/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        setIsLoggedIn(true);
        setError('');
        fetchHistory();
      } else {
        setError('❌ 비밀번호가 틀렸습니다!');
      }
    } catch (e) {
      setError('❌ 서버 연결 실패!');
    }
  };

  // 이력 불러오기
  const fetchHistory = async () => {
    try {
      const res = await fetch('https://news-lens-production-1d21.up.railway.app/admin/history');
      const data = await res.json();
      setHistory(data);
    } catch (e) {
      console.log('이력 불러오기 실패');
    }
  };

  // 개별 삭제
  const deleteItem = async (id) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return;
    try {
      const res = await fetch('https://news-lens-production-1d21.up.railway.app/admin/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, id }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage('✅ 삭제 완료!');
        fetchHistory();
      }
    } catch (e) {
      setMessage('❌ 삭제 실패!');
    }
  };

  // 전체 초기화
  const resetAll = async () => {
    if (!window.confirm('정말 전체 초기화 하시겠습니까?\n이 작업은 되돌릴 수 없습니다!')) return;
    try {
      const res = await fetch('https://news-lens-production-1d21.up.railway.app/admin/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage('✅ 전체 초기화 완료!');
        fetchHistory();
      }
    } catch (e) {
      setMessage('❌ 초기화 실패!');
    }
  };

  // 판단 텍스트
  const getJudgmentText = (judgment) => {
    if (judgment === 'reliable') return '✅ 신뢰';
    if (judgment === 'unreliable') return '❌ 불신';
    return '🤔 보류';
  };

  // 판단 색상
  const getJudgmentColor = (judgment) => {
    if (judgment === 'reliable') return { background: '#dcfce7', color: '#16a34a' };
    if (judgment === 'unreliable') return { background: '#fee2e2', color: '#dc2626' };
    return { background: '#fef3c7', color: '#d97706' };
  };

  // 점수 색상
  const getScoreColor = (score) => {
    if (score >= 70) return '#16a34a';
    if (score >= 40) return '#d97706';
    return '#dc2626';
  };

  return (
    <div style={{ fontFamily: 'Apple SD Gothic Neo, sans-serif', background: '#f0f4ff', minHeight: '100vh' }}>

      {/* 헤더 */}
      <header style={{ background: 'white', padding: '16px 32px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2563eb' }}>뉴스<span style={{ color: '#1f2937' }}>렌즈</span></span>
        <span style={{ background: '#fee2e2', color: '#dc2626', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '99px' }}>ADMIN</span>
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: '#4b5563' }}>관리자 페이지</span>
            <button
              onClick={onBack}
              style={{ background: '#dbeafe', color: '#2563eb', border: 'none', borderRadius: '6px', padding: '6px 12px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}
  >
             ← 메인으로
         </button>
        </span>
      </header>

      <main style={{ maxWidth: '820px', margin: '40px auto', padding: '0 20px 80px' }}>

        {!isLoggedIn ? (
          /* 로그인 화면 */
          <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '40px', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔐</div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px' }}>관리자 로그인</h2>
            <p style={{ color: '#4b5563', fontSize: '0.9rem', marginBottom: '24px' }}>관리자 비밀번호를 입력해주세요</p>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              placeholder="비밀번호 입력..."
              style={{ width: '100%', maxWidth: '300px', border: '1.5px solid #e5e7eb', borderRadius: '8px', padding: '12px 16px', fontSize: '0.95rem', fontFamily: 'inherit', marginBottom: '12px', display: 'block', margin: '0 auto 12px' }}
            />
            {error && (
              <div style={{ color: '#dc2626', fontSize: '0.9rem', marginBottom: '12px' }}>{error}</div>
            )}
            <button
              onClick={handleLogin}
              style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', padding: '11px 32px', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer', marginTop: '12px' }}
            >
              🔓 로그인
            </button>
          </div>

        ) : (
          /* 관리자 대시보드 */
          <>
            {/* 상단 통계 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
              <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '20px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#2563eb' }}>{history.length}</div>
                <div style={{ fontSize: '0.85rem', color: '#4b5563', marginTop: '4px' }}>전체 분석 수</div>
              </div>
              <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '20px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#16a34a' }}>{history.filter(h => h.judgment === 'reliable').length}</div>
                <div style={{ fontSize: '0.85rem', color: '#4b5563', marginTop: '4px' }}>신뢰 판단</div>
              </div>
              <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '20px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#dc2626' }}>{history.filter(h => h.judgment === 'unreliable').length}</div>
                <div style={{ fontSize: '0.85rem', color: '#4b5563', marginTop: '4px' }}>불신 판단</div>
              </div>
            </div>

            {/* 이력 관리 */}
            <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>📋 전체 분석 이력</div>
                <button
                  onClick={resetAll}
                  style={{ background: '#dc2626', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 16px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  🗑️ 전체 초기화
                </button>
              </div>

              {message && (
                <div style={{ background: '#f3f4f6', borderRadius: '8px', padding: '12px', marginBottom: '16px', fontSize: '0.9rem', color: '#4b5563' }}>
                  {message}
                </div>
              )}

              {history.length > 0 ? (
                history.map((item) => (
                  <div key={item.id} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '14px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '4px' }}>{item.title}</div>
                      <div style={{ fontSize: '0.78rem', color: '#4b5563' }}>
                        {item.created_at} · 신뢰도
                        <span style={{ fontWeight: 700, color: getScoreColor(item.score), marginLeft: '4px' }}>{item.score}점</span>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, padding: '4px 12px', borderRadius: '99px', ...getJudgmentColor(item.judgment), flexShrink: 0 }}>
                      {getJudgmentText(item.judgment)}
                    </span>
                    <button
                      onClick={() => deleteItem(item.id)}
                      style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', padding: '6px 12px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', flexShrink: 0 }}
                    >
                      🗑️ 삭제
                    </button>
                  </div>
                ))
              ) : (
                <p style={{ color: '#4b5563', fontSize: '0.9rem', textAlign: 'center', padding: '20px' }}>이력이 없습니다.</p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Admin;