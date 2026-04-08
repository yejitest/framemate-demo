'use client'

import { useEffect, useState, useRef, useCallback } from 'react'


type StepId = 1 | 2 | 3

const TOKENS = [
  { type: 'color', name: 'color/fg',      swatch: '#0F0F1A' },
  { type: 'color', name: 'color/accent',  swatch: '#7C3AED' },
  { type: 'color', name: 'color/surface', swatch: '#F7F7FA', border: '#E4E4E7' },
  { type: 'typo',  name: 'heading/xl',    swatch: null },
  { type: 'typo',  name: 'body/md',       swatch: null },
  { type: 'comp',  name: 'Button · 3',    swatch: null },
  { type: 'comp',  name: 'Input · 2',     swatch: null },
]

const PROMPT = '로그인 화면 만들어줘.\n이메일/비밀번호 입력, 로그인 버튼, 소셜 로그인 포함해서.'

const LAYERS = [
  { id: 'logo',     label: 'Header — Logo + Title',   delay: 250  },
  { id: 'email',    label: 'Input — Email',            delay: 650  },
  { id: 'password', label: 'Input — Password',         delay: 1000 },
  { id: 'cta',      label: 'Button — Primary CTA',     delay: 1330 },
  { id: 'social',   label: 'Divider + 소셜 버튼 3개',  delay: 1650 },
]

// ─── Shared ───────────────────────────────────────────────────────────────────

function MacDots() {
  return (
    <div style={{ display: 'flex', gap: 5 }}>
      {['#ff5f57', '#febc2e', '#28c840'].map(c => (
        <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
      ))}
    </div>
  )
}

function Spinner() {
  return (
    <div style={{
      width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
      border: '1.5px solid rgba(255,255,255,0.3)', borderTopColor: '#fff',
      animation: 'spin 0.7s linear infinite',
    }} />
  )
}

function PrimaryBtn({
  children, onClick, disabled, done,
}: {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  done?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: '100%', padding: '9px 0',
        background: done ? '#16a34a' : '#0f0f1a',
        color: '#fff', border: 'none', borderRadius: 8,
        fontFamily: 'Pretendard, sans-serif', fontSize: 12, fontWeight: 700,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled && !done ? 0.5 : 1,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        transition: 'background 0.3s',
      }}
    >
      {children}
    </button>
  )
}

function Lozenge({ children, variant }: { children: React.ReactNode; variant: 'purple' | 'green' | 'gray' }) {
  const map = {
    purple: { background: 'rgba(124,58,237,0.1)', color: '#7c3aed' },
    green:  { background: 'rgba(22,163,74,0.1)',  color: '#16a34a' },
    gray:   { background: 'rgba(0,0,0,0.06)',     color: '#555'    },
  }
  return (
    <span style={{ ...map[variant], padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
      {children}
    </span>
  )
}

// ─── Step 1 ───────────────────────────────────────────────────────────────────

function Step1Preview({ phase, tokenCount }: { phase: string; tokenCount: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
      {/* URL row */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        border: '1.5px solid', borderRadius: 10, padding: '9px 12px',
        borderColor: phase === 'done' ? '#16a34a' : phase === 'connecting' ? '#7c3aed' : '#e0e0e6',
        background: phase === 'done' ? '#f0fdf4' : '#fff',
        transition: 'all 0.3s',
      }}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
          stroke={phase === 'done' ? '#16a34a' : '#aaa'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
        </svg>
        <span style={{
          fontSize: 10, fontFamily: 'monospace', flex: 1,
          color: phase === 'idle' ? '#bbb' : phase === 'done' ? '#16a34a' : '#7c3aed',
          transition: 'color 0.3s',
        }}>
          {phase === 'idle' ? 'figma.com/file/...' : 'figma.com/file/AbC123xYz...'}
        </span>
        {phase === 'connecting' && (
          <div style={{ width: 10, height: 10, borderRadius: '50%', border: '1.5px solid #e0d0ff', borderTopColor: '#7c3aed', animation: 'spin 0.7s linear infinite', flexShrink: 0 }} />
        )}
        {phase === 'done' && <span style={{ fontSize: 9, fontWeight: 700, color: '#16a34a', flexShrink: 0 }}>연결됨</span>}
      </div>

      {/* Token rows */}
      {tokenCount > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {TOKENS.slice(0, tokenCount).map((t) => (
            <div key={t.name} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '5px 8px', borderRadius: 7,
              background: '#fff', border: '1px solid #f0f0f2',
              animation: 'fadeUp 0.2s ease forwards',
            }}>
              {t.type === 'color' && t.swatch ? (
                <div style={{ width: 11, height: 11, borderRadius: 3, background: t.swatch, border: t.border ? `1px solid ${t.border}` : '1px solid rgba(0,0,0,0.07)', flexShrink: 0 }} />
              ) : (
                <span style={{ fontSize: 9, width: 11, textAlign: 'center', flexShrink: 0, color: '#888' }}>
                  {t.type === 'typo' ? 'T' : '◇'}
                </span>
              )}
              <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#444', flex: 1 }}>{t.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Summary tags */}
      {phase === 'done' && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', animation: 'fadeUp 0.3s ease forwards' }}>
          <Lozenge variant="purple">12 색상 토큰</Lozenge>
          <Lozenge variant="green">6 타이포</Lozenge>
          <Lozenge variant="gray">24 컴포넌트</Lozenge>
        </div>
      )}
    </div>
  )
}

function Step1Panel({ phase, onConnect }: { phase: string; onConnect: () => void }) {
  return (
    <>
      <div style={{ padding: '12px 14px 8px' }}>
        <div style={{ border: '1px solid #ebebed', borderRadius: 8, padding: '10px 12px' }}>
          <p style={{ fontSize: 10, color: '#666', lineHeight: 1.6, marginBottom: 10 }}>
            Figma 파일 URL을 입력하면 컬러 토큰, 타이포그래피, 컴포넌트를 자동으로 인식합니다.
          </p>
          <PrimaryBtn onClick={onConnect} disabled={phase !== 'idle'} done={phase === 'done'}>
            {phase === 'idle' && '시스템 가이드 연결하기'}
            {phase === 'connecting' && <><Spinner />분석 중...</>}
            {phase === 'done' && '✓ 연결 완료'}
          </PrimaryBtn>
        </div>
      </div>
      <div style={{ padding: '10px 14px', borderTop: '1px solid #ebebed' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5 }}>
          {[['색상', '12'], ['타이포', '6'], ['컴포넌트', '24']].map(([label, n]) => (
            <div key={label} style={{ textAlign: 'center', padding: '8px 4px', background: '#f9f9fb', borderRadius: 8, border: '1px solid #f0f0f2' }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: phase === 'done' ? '#0f0f1a' : '#ddd', transition: 'color 0.4s' }}>{phase === 'done' ? n : '—'}</div>
              <div style={{ fontSize: 8, color: '#aaa', marginTop: 1 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// ─── Step 2 ───────────────────────────────────────────────────────────────────

const PLAN_ITEMS = [
  'Frame — Login Form (375×812)',
  'Header — Logo + 앱 타이틀',
  'Input — Email 입력',
  'Input — Password 입력',
  'Button — Primary "로그인"',
  'Divider + 소셜 버튼 3개',
]

function Step2Preview({ phase, typedLen, planVisible }: { phase: string; typedLen: number; planVisible: boolean }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* User bubble */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{
          background: '#0f0f1a', color: '#fff',
          fontSize: 11, lineHeight: 1.6, padding: '10px 13px',
          borderRadius: '14px 14px 4px 14px',
          maxWidth: '88%', whiteSpace: 'pre-wrap', minHeight: 20,
        }}>
          {PROMPT.slice(0, typedLen)}
          {phase === 'typing' && (
            <span style={{ display: 'inline-block', width: 2, height: 12, background: '#fff', marginLeft: 2, animation: 'blink 0.7s step-end infinite', verticalAlign: 'middle' }} />
          )}
        </div>
      </div>

      {/* Agent plan */}
      {planVisible && (
        <div style={{ display: 'flex', gap: 8, animation: 'fadeUp 0.3s ease forwards' }}>
          <div style={{ width: 20, height: 20, borderRadius: 6, background: '#0f0f1a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <div style={{ flex: 1, background: '#fff', border: '1px solid #e8e8ee', borderRadius: '4px 14px 14px 14px', padding: '10px 12px' }}>
            <p style={{ fontSize: 11, color: '#555', marginBottom: 8, lineHeight: 1.5 }}>
              로그인 화면을 스캐폴딩할게요. 디자인 시스템 토큰을 적용해 생성합니다.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {PLAN_ITEMS.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 13, height: 13, borderRadius: '50%', background: '#f5f3ff', border: '1px solid #ede9fe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontSize: 7, fontWeight: 800, color: '#7c3aed' }}>{i + 1}</span>
                  </div>
                  <span style={{ fontSize: 9, color: '#555', fontFamily: 'monospace' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Step2Panel({ phase, onRequest }: { phase: string; onRequest: () => void }) {
  return (
    <>
      <div style={{ padding: '10px 14px', borderBottom: '1px solid #ebebed' }}>
        <div style={{ display: 'flex', gap: 4 }}>
          <button style={{ flex: 1, padding: '5px 0', border: '1px solid #ebebed', borderRadius: 6, fontFamily: 'Pretendard, sans-serif', fontSize: 9, fontWeight: 600, color: '#aaa', background: '#f9f9f9', cursor: 'default' }}>컴포넌트 생성</button>
          <button style={{ flex: 1, padding: '5px 0', border: '1px solid #0f0f1a', borderRadius: 6, fontFamily: 'Pretendard, sans-serif', fontSize: 9, fontWeight: 700, color: '#fff', background: '#0f0f1a', cursor: 'default' }}>스크린 스캐폴딩</button>
        </div>
      </div>
      <div style={{ padding: '10px 14px 8px' }}>
        <div style={{ border: '1px solid #ebebed', borderRadius: 8, padding: '10px 12px' }}>
          <div style={{ fontSize: 8, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>요청 프롬프트</div>
          <div style={{ fontSize: 11, color: phase === 'idle' ? '#ccc' : '#1a1a1a', lineHeight: 1.5, marginBottom: 10, whiteSpace: 'pre-wrap', minHeight: 40 }}>
            {phase === 'idle' ? 'UI를 자연어로 설명하세요...' : PROMPT}
          </div>
          <PrimaryBtn onClick={onRequest} disabled={phase !== 'idle'} done={phase === 'done'}>
            {phase === 'idle' && '스크린 생성 요청'}
            {(phase === 'typing' || phase === 'planning') && <><Spinner />분석 중...</>}
            {phase === 'done' && '✓ 플랜 완성'}
          </PrimaryBtn>
        </div>
      </div>
    </>
  )
}

// ─── Step 3 ───────────────────────────────────────────────────────────────────

function PhoneEl({
  id, visible, active, badge, flash, onSelect, children,
}: {
  id: string; visible: boolean; active: boolean; badge: number
  flash: boolean; onSelect: (id: string) => void; children: React.ReactNode
}) {
  return (
    <div
      onClick={() => visible && onSelect(id)}
      style={{
        position: 'relative',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(6px)',
        transition: 'opacity 0.3s, transform 0.3s',
        cursor: visible ? 'pointer' : 'default',
        filter: flash ? 'brightness(1.3) saturate(0.4)' : 'brightness(1)',
      }}
    >
      {/* Selection ring */}
      {active && (
        <>
          <div style={{ position: 'absolute', inset: -2, borderRadius: 7, border: '1.5px solid #18A0FB', pointerEvents: 'none', zIndex: 10 }} />
          {[{ top: -3, left: -3 }, { top: -3, right: -3 }, { bottom: -3, left: -3 }, { bottom: -3, right: -3 }].map((pos, i) => (
            <div key={i} style={{ position: 'absolute', width: 5, height: 5, background: '#fff', border: '1.5px solid #18A0FB', borderRadius: 1, zIndex: 12, ...pos }} />
          ))}
          <div style={{ position: 'absolute', top: -14, left: 0, background: '#18A0FB', color: '#fff', fontSize: 7, fontWeight: 700, padding: '1px 5px', borderRadius: 3, whiteSpace: 'nowrap', zIndex: 15 }}>
            {id.charAt(0).toUpperCase() + id.slice(1)}
          </div>
        </>
      )}
      {/* Badge */}
      {visible && (
        <div style={{ position: 'absolute', top: -5, right: -5, width: 13, height: 13, borderRadius: '50%', background: active ? '#18A0FB' : '#1a1a1a', color: '#fff', fontSize: 7, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 11, transition: 'background 0.2s' }}>
          {badge}
        </div>
      )}
      {children}
    </div>
  )
}

function Step3Preview({
  phase, layers, activeLayer, beamActive, scanTint, flashLayer, onSelect,
}: {
  phase: string; layers: Set<string>; activeLayer: string | null
  beamActive: boolean; scanTint: boolean; flashLayer: string | null
  onSelect: (id: string) => void
}) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* Canvas */}
      <div style={{
        background: '#e5e5eb',
        backgroundImage: 'radial-gradient(circle, #c0c0c8 1px, transparent 1px)',
        backgroundSize: '14px 14px',
        borderRadius: 10, border: '1px solid rgba(0,0,0,0.07)',
        position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '28px 20px 16px',
      }}>
        {/* Scan beam */}
        <div style={{
          position: 'absolute', left: 0, right: 0, height: 2,
          background: 'linear-gradient(90deg, transparent 5%, #18A0FB 50%, transparent 95%)',
          boxShadow: '0 0 10px 2px rgba(24,160,251,0.5)',
          pointerEvents: 'none', zIndex: 50, top: 0,
          animation: beamActive ? 'beamSweep 2s cubic-bezier(0.4,0,0.6,1) forwards' : 'none',
          opacity: beamActive ? 1 : 0,
        }} />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(24,160,251,0.04)', opacity: scanTint ? 1 : 0, transition: 'opacity 0.3s', pointerEvents: 'none', zIndex: 5 }} />

        {/* Toolbar */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 22, background: 'rgba(238,238,242,0.95)', backdropFilter: 'blur(6px)', borderBottom: '1px solid #d4d4dc', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px', zIndex: 20 }}>
          <div style={{ display: 'flex', gap: 3 }}>
            {['#ff5f57', '#febc2e', '#28c840'].map(c => <div key={c} style={{ width: 6, height: 6, borderRadius: '50%', background: c }} />)}
          </div>
          <span style={{ fontSize: 7, fontWeight: 600, color: '#999' }}>Login Form · 375×812</span>
          <span style={{ fontSize: 7, color: '#bbb' }}>100%</span>
        </div>

        {/* Phone */}
        <div style={{
          width: 165,
          background: '#fff',
          borderRadius: 14,
          boxShadow: '0 0 0 1px rgba(0,0,0,0.07), 0 6px 24px rgba(0,0,0,0.14)',
          overflow: 'hidden',
          opacity: layers.has('logo') ? 1 : 0.3,
          transform: layers.has('logo') ? 'scale(1)' : 'scale(0.97)',
          transition: 'opacity 0.4s, transform 0.4s',
        }}>
          {/* Status bar */}
          <div style={{ height: 12, background: '#f9f9fb', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px' }}>
            <span style={{ fontSize: 5.5, fontWeight: 700, color: '#888' }}>9:41</span>
            <span style={{ fontSize: 5.5, color: '#aaa' }}>●●●▲■</span>
          </div>

          {/* Content — fixed height, no scroll */}
          <div style={{ padding: '14px 12px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>

            <PhoneEl id="logo" visible={layers.has('logo')} active={activeLayer === 'logo'} badge={1} flash={flashLayer === 'logo'} onSelect={onSelect}>
              <div style={{ textAlign: 'center', paddingBottom: 2 }}>
                <div style={{ width: 20, height: 20, borderRadius: 5, background: '#0f0f1a', margin: '0 auto 4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
                </div>
                <div style={{ fontSize: 9, fontWeight: 800, color: '#0f0f1a', letterSpacing: -0.3 }}>Framemate</div>
                <div style={{ fontSize: 7, color: '#bbb', marginTop: 1 }}>AI Design Agent</div>
              </div>
            </PhoneEl>

            <PhoneEl id="email" visible={layers.has('email')} active={activeLayer === 'email'} badge={2} flash={flashLayer === 'email'} onSelect={onSelect}>
              <div style={{ border: '1px solid #e4e4e7', borderRadius: 5, padding: '5px 7px' }}>
                <div style={{ fontSize: 6.5, color: '#aaa', marginBottom: 1 }}>이메일</div>
                <div style={{ fontSize: 8, color: '#ccc' }}>hello@framemate.io</div>
              </div>
            </PhoneEl>

            <PhoneEl id="password" visible={layers.has('password')} active={activeLayer === 'password'} badge={3} flash={flashLayer === 'password'} onSelect={onSelect}>
              <div style={{ border: '1px solid #e4e4e7', borderRadius: 5, padding: '5px 7px' }}>
                <div style={{ fontSize: 6.5, color: '#aaa', marginBottom: 1 }}>비밀번호</div>
                <div style={{ fontSize: 8, color: '#ccc', letterSpacing: 3 }}>••••••</div>
              </div>
            </PhoneEl>

            <PhoneEl id="cta" visible={layers.has('cta')} active={activeLayer === 'cta'} badge={4} flash={flashLayer === 'cta'} onSelect={onSelect}>
              <div style={{ background: '#0f0f1a', borderRadius: 6, padding: '7px', textAlign: 'center' }}>
                <span style={{ fontSize: 9, fontWeight: 700, color: '#fff' }}>로그인</span>
              </div>
            </PhoneEl>

            <PhoneEl id="social" visible={layers.has('social')} active={activeLayer === 'social'} badge={5} flash={flashLayer === 'social'} onSelect={onSelect}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ flex: 1, height: 1, background: '#f0f0f2' }} />
                  <span style={{ fontSize: 6.5, color: '#ccc', fontWeight: 600 }}>또는</span>
                  <div style={{ flex: 1, height: 1, background: '#f0f0f2' }} />
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {['G', 'K', 'N'].map(s => (
                    <div key={s} style={{ flex: 1, border: '1px solid #e4e4e7', borderRadius: 5, padding: '5px', textAlign: 'center' }}>
                      <span style={{ fontSize: 8, fontWeight: 800, color: '#666' }}>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </PhoneEl>

          </div>
        </div>
      </div>

      {/* Summary tags */}
      {phase === 'done' && (
        <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap', animation: 'fadeUp 0.3s ease forwards' }}>
          <Lozenge variant="purple">5 레이어 생성</Lozenge>
          <Lozenge variant="green">토큰 자동 적용</Lozenge>
          <Lozenge variant="gray">Auto Layout</Lozenge>
        </div>
      )}
    </div>
  )
}

function Step3Panel({
  phase, layers, activeLayer, onGenerate, onSelect, onReset,
}: {
  phase: string; layers: Set<string>; activeLayer: string | null
  onGenerate: () => void; onSelect: (id: string) => void; onReset: () => void
}) {
  return (
    <>
      <div style={{ padding: '10px 14px 8px' }}>
        <div style={{ border: '1px solid #ebebed', borderRadius: 8, padding: '10px 12px' }}>
          <p style={{ fontSize: 10, color: '#666', lineHeight: 1.5, marginBottom: 10 }}>로그인 화면 · 375×812 · 디자인 시스템 토큰 적용</p>
          <PrimaryBtn onClick={onGenerate} disabled={phase !== 'idle'} done={phase === 'done'}>
            {phase === 'idle' && 'Figma에 그리기'}
            {phase === 'scanning' && <><Spinner />생성 중...</>}
            {phase === 'done' && '✓ Figma 반영 완료'}
          </PrimaryBtn>
        </div>
      </div>

      {/* Layer list */}
      <div style={{ padding: '8px 14px' }}>
        {LAYERS.map((layer) => {
          const done = layers.has(layer.id)
          const active = activeLayer === layer.id
          return (
            <div
              key={layer.id}
              onClick={() => done && onSelect(layer.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '6px 8px', borderRadius: 7, marginBottom: 3,
                border: active ? '1px solid #18A0FB' : '1px solid #ebebed',
                background: active ? 'rgba(24,160,251,0.04)' : '#f9f9fb',
                cursor: done ? 'pointer' : 'default',
                opacity: done ? 1 : 0.3,
                transition: 'all 0.2s',
              }}
            >
              <div style={{ width: 13, height: 13, borderRadius: '50%', background: done ? '#0f0f1a' : '#e8e8ee', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {done && <svg width="7" height="7" viewBox="0 0 10 10" fill="none"><path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              </div>
              <span style={{ fontSize: 9, color: done ? '#1a1a1a' : '#aaa', fontFamily: 'monospace', fontWeight: done ? 600 : 400, flex: 1 }}>{layer.label}</span>
              {done && <span style={{ fontSize: 7, fontWeight: 700, background: 'rgba(22,163,74,0.1)', color: '#16a34a', padding: '1px 5px', borderRadius: 10 }}>완성</span>}
            </div>
          )
        })}
      </div>

      {/* Export row */}
      {phase === 'done' && (
        <div style={{ padding: '8px 14px', borderTop: '1px solid #ebebed', display: 'flex', gap: 6 }}>
          <a href="/plugin" style={{ flex: 1, textDecoration: 'none' }}>
            <button style={{ width: '100%', padding: '7px 0', background: '#0f0f1a', color: '#fff', border: 'none', borderRadius: 7, fontFamily: 'Pretendard, sans-serif', fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
              플러그인으로 실행
            </button>
          </a>
          <button onClick={onReset} style={{ padding: '7px 12px', background: '#f9f9f9', color: '#555', border: '1px solid #ebebed', borderRadius: 7, fontFamily: 'Pretendard, sans-serif', fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
            초기화
          </button>
        </div>
      )}
    </>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function DemoPage() {
  const [step, setStep] = useState<StepId>(1)

  // Step 1
  const [s1Phase, setS1Phase] = useState<'idle'|'connecting'|'done'>('idle')
  const [s1Tokens, setS1Tokens] = useState(0)

  // Step 2
  const [s2Phase, setS2Phase] = useState<'idle'|'typing'|'planning'|'done'>('idle')
  const [s2Len, setS2Len]   = useState(0)
  const [s2Plan, setS2Plan] = useState(false)

  // Step 3
  const [s3Phase, setS3Phase]   = useState<'idle'|'scanning'|'done'>('idle')
  const [s3Layers, setS3Layers] = useState<Set<string>>(new Set())
  const [s3Active, setS3Active] = useState<string|null>(null)
  const [s3Beam, setS3Beam]     = useState(false)
  const [s3Tint, setS3Tint]     = useState(false)
  const [s3Flash, setS3Flash]   = useState<string|null>(null)
  const [s3Done, setS3Done]     = useState(false)

  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const add = (fn: () => void, ms: number) => { const t = setTimeout(fn, ms); timers.current.push(t) }

  const resetAll = useCallback(() => {
    timers.current.forEach(clearTimeout); timers.current = []
    setStep(1)
    setS1Phase('idle'); setS1Tokens(0)
    setS2Phase('idle'); setS2Len(0); setS2Plan(false)
    setS3Phase('idle'); setS3Layers(new Set()); setS3Active(null)
    setS3Beam(false); setS3Tint(false); setS3Flash(null); setS3Done(false)
  }, [])

  useEffect(() => () => { timers.current.forEach(clearTimeout) }, [])

  const connect = useCallback(() => {
    if (s1Phase !== 'idle') return
    setS1Phase('connecting')
    TOKENS.forEach((_, i) => add(() => setS1Tokens(i + 1), 700 + i * 160))
    add(() => setS1Phase('done'), 700 + TOKENS.length * 160 + 200)
  }, [s1Phase])

  const request = useCallback(() => {
    if (s2Phase !== 'idle') return
    setS2Phase('typing')
    PROMPT.split('').forEach((_, i) => add(() => setS2Len(i + 1), i * 26))
    const end = PROMPT.length * 26
    add(() => { setS2Phase('planning'); setS2Plan(true) }, end + 400)
    add(() => setS2Phase('done'), end + 1300)
  }, [s2Phase])

  const generate = useCallback(() => {
    if (s3Phase !== 'idle') return
    setS3Phase('scanning'); setS3Tint(true)
    add(() => setS3Beam(true), 150)
    LAYERS.forEach(l => {
      add(() => { setS3Flash(l.id); setTimeout(() => setS3Flash(null), 360) }, l.delay + 80)
      add(() => setS3Layers(p => new Set([...p, l.id])), l.delay + 320)
    })
    const end = LAYERS[LAYERS.length - 1].delay + 680
    add(() => { setS3Tint(false); setS3Beam(false); setS3Phase('done'); add(() => setS3Done(true), 350) }, end)
  }, [s3Phase])

  const step1done = s1Phase === 'done'
  const step2done = s2Phase === 'done'
  const step3done = s3Phase === 'done'

  const STEPS = [
    { n: 1 as StepId, label: '시스템 연결', done: step1done },
    { n: 2 as StepId, label: '스크린 요청', done: step2done },
    { n: 3 as StepId, label: '피그마 출력', done: step3done },
  ]

  const summaryLabel = step === 1
    ? (s1Phase === 'done' ? '✓ 연결 완료' : s1Phase === 'connecting' ? '⟳ 분석 중' : '')
    : step === 2
    ? (s2Phase === 'done' ? '✓ 플랜 완성' : s2Phase !== 'idle' ? '⟳ 작성 중' : '')
    : (s3Phase === 'done' ? '✓ 생성 완료' : s3Phase === 'scanning' ? '⟳ 생성 중' : '')

  return (
    <>
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { zoom: 1.3; }
        html, body {
          font-family: "Pretendard", -apple-system, BlinkMacSystemFont, sans-serif;
          background: #f5f5f7;
          color: #1a1a1a;
          -webkit-font-smoothing: antialiased;
          height: 100%;
          overflow: hidden;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes beamSweep { 0% { top:0%; opacity:1; } 80% { top:100%; opacity:1; } 100% { top:100%; opacity:0; } }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }
      `}</style>

      <div style={{ height: 'calc(100vh / 1.3)', overflow: 'hidden', background: '#f5f5f7', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '28px 24px' }}>
        <div style={{ width: '100%', maxWidth: 720 }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <h1 style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 6 }}>Framemate</h1>
            <p style={{ fontSize: 14, color: '#888', lineHeight: 1.5 }}>디자인 시스템을 기반으로 프롬프트 입력만으로 Figma 화면을 자동 생성하는 AI 에이전트 플러그인</p>
          </div>

          {/* Step indicator */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 20 }}>
            {STEPS.map((s, i) => (
              <div key={s.n} style={{ display: 'flex', alignItems: 'center' }}>
                <button
                  onClick={() => setStep(s.n)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', border: 'none', background: 'transparent', cursor: 'pointer' }}
                >
                  {/* Node */}
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 8, fontWeight: 800,
                    background: s.done || step === s.n ? '#0f0f1a' : '#e8e8ec',
                    color: s.done || step === s.n ? '#fff' : '#b0b0b8',
                    transition: 'all 0.25s',
                    boxShadow: step === s.n && !s.done ? '0 0 0 3px rgba(15,15,26,0.12)' : 'none',
                  }}>
                    {s.done
                      ? <svg width="8" height="8" viewBox="0 0 10 10" fill="none"><path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      : s.n
                    }
                  </div>
                  {/* Label */}
                  <span style={{
                    fontSize: 11, fontWeight: step === s.n ? 700 : 500,
                    fontFamily: 'Pretendard, sans-serif',
                    color: step === s.n ? '#0f0f1a' : s.done ? '#888' : '#b8b8c0',
                    letterSpacing: '-0.02em', transition: 'color 0.25s',
                  }}>
                    {s.label}
                  </span>
                </button>
                {i < STEPS.length - 1 && (
                  <div style={{ width: 24, height: 1, background: STEPS[i].done ? '#0f0f1a' : '#dcdce0', transition: 'background 0.4s', marginBottom: 1 }} />
                )}
              </div>
            ))}
          </div>

          {/* Two-column — fixed height so title never moves */}
          <div style={{ display: 'flex', gap: 20, alignItems: 'stretch', height: 390 }}>

            {/* Left — preview (no background, just sits on gray) */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0, overflow: 'hidden' }}>
              {/* Label row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Preview</span>
                {summaryLabel && <span style={{ fontSize: 11, color: '#888' }}>{summaryLabel}</span>}
              </div>

              {/* Content */}
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                {step === 1 && <Step1Preview phase={s1Phase} tokenCount={s1Tokens} />}
                {step === 2 && <Step2Preview phase={s2Phase} typedLen={s2Len} planVisible={s2Plan} />}
                {step === 3 && (
                  <Step3Preview
                    phase={s3Phase} layers={s3Layers} activeLayer={s3Active}
                    beamActive={s3Beam} scanTint={s3Tint} flashLayer={s3Flash}
                    onSelect={id => setS3Active(p => p === id ? null : id)}
                  />
                )}
              </div>

              {/* Next step nudge */}
              {step === 1 && step1done && (
                <button
                  onClick={() => setStep(2)}
                  style={{ marginTop: 16, padding: '11px 16px', background: '#fff', border: '1.5px solid #0f0f1a', borderRadius: 10, fontFamily: 'Pretendard, sans-serif', fontSize: 13, fontWeight: 700, color: '#0f0f1a', cursor: 'pointer', width: '100%', letterSpacing: '-0.02em', transition: 'background 0.15s, color 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#0f0f1a'; e.currentTarget.style.color = '#fff' }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#0f0f1a' }}
                >
                  2단계 · 스크린 요청하기
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
              )}
              {step === 2 && step2done && (
                <button
                  onClick={() => setStep(3)}
                  style={{ marginTop: 16, padding: '11px 16px', background: '#fff', border: '1.5px solid #0f0f1a', borderRadius: 10, fontFamily: 'Pretendard, sans-serif', fontSize: 13, fontWeight: 700, color: '#0f0f1a', cursor: 'pointer', width: '100%', letterSpacing: '-0.02em', transition: 'background 0.15s, color 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#0f0f1a'; e.currentTarget.style.color = '#fff' }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#0f0f1a' }}
                >
                  3단계 · 피그마에 그리기
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
              )}
            </div>

            {/* Right — plugin panel */}
            <div style={{ width: 250, flexShrink: 0, background: '#2c2c2c', borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.14)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {/* Titlebar */}
              <div style={{ display: 'flex', alignItems: 'center', padding: '9px 13px' }}>
                <MacDots />
                <span style={{ flex: 1, textAlign: 'center', color: '#888', fontSize: 11, fontWeight: 500 }}>Framemate</span>
                {/* Balance spacer — same width as MacDots (3×10px dots + 2×5px gaps = 40px) */}
                <div style={{ width: 40, flexShrink: 0 }} />
              </div>

              {/* Body — flex column so summary bar sticks to bottom */}
              <div style={{ background: '#fff', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Plugin header — fixed */}
                <div style={{ padding: '9px 13px', borderBottom: '1px solid #ebebed', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <div style={{ width: 22, height: 22, background: '#0f0f1a', borderRadius: 5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: -0.3, color: '#1a1a1a' }}>Framemate</div>
                    <div style={{ fontSize: 9, color: '#aaa' }}>AI Design Agent</div>
                  </div>
                  <div style={{ marginLeft: 'auto' }}>
                    <span style={{ fontSize: 8, fontWeight: 600, padding: '2px 6px', borderRadius: 20, background: 'rgba(124,58,237,0.1)', color: '#7c3aed', border: '1px solid rgba(124,58,237,0.2)' }}>
                      {step === 1 ? 'STEP 1' : step === 2 ? 'STEP 2' : 'STEP 3'}
                    </span>
                  </div>
                </div>

                {/* Scrollable step content */}
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  {step === 1 && <Step1Panel phase={s1Phase} onConnect={connect} />}
                  {step === 2 && <Step2Panel phase={s2Phase} onRequest={request} />}
                  {step === 3 && (
                    <Step3Panel
                      phase={s3Phase} layers={s3Layers} activeLayer={s3Active}
                      onGenerate={generate}
                      onSelect={id => setS3Active(p => p === id ? null : id)}
                      onReset={resetAll}
                    />
                  )}
                </div>

                {/* Summary bar — always pinned to bottom */}
                <div style={{ padding: '8px 13px', borderTop: '1px solid #ebebed', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#1a1a1a' }}>
                      {step === 1 ? (s1Phase === 'done' ? '연결 완료' : '대기 중') : step === 2 ? (s2Phase === 'done' ? '플랜 완성' : '입력 대기') : (s3Phase === 'done' ? '생성 완료' : `${s3Layers.size}/${LAYERS.length} 완료`)}
                    </div>
                    <div style={{ fontSize: 9, color: '#aaa' }}>
                      {step === 1 ? '디자인 시스템' : step === 2 ? '스크린 스캐폴딩' : '피그마 캔버스'}
                    </div>
                  </div>
                  <div style={{ fontSize: 8, color: '#bbb', textAlign: 'right', lineHeight: 1.6 }}>
                    Figma Plugin<br />v0.1-alpha
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
