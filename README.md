# Stock Report Generator

Next.js + Mastra + E2B를 활용한 **원클릭 주식 분석 리포트 생성기**

티커 심볼을 입력하면 AI 에이전트가 E2B 샌드박스에서 Python 코드를 실행하여 PDF 리포트를 자동 생성합니다.

## Features

- **실시간 주가 데이터**: yfinance를 통한 최신 주가 정보 수집
- **시각화**: matplotlib을 이용한 1년 가격 차트 생성
- **PDF 자동 생성**: fpdf로 리포트 생성 후 자동 다운로드
- **AI 에이전트**: Mastra 프레임워크 기반 도구 호출

## Tech Stack

| 카테고리 | 기술 |
|---------|------|
| Frontend | Next.js 16, React 19, Tailwind CSS 4 |
| AI Agent | Mastra, Azure OpenAI (gpt-4.1-mini) |
| Code Execution | E2B Code Interpreter |
| PDF Generation | Python (yfinance, matplotlib, fpdf2) |

## Architecture

```
사용자 입력 (AAPL)
       ↓
Next.js API Route (/api/analyze)
       ↓
Mastra Agent (stockAnalystAgent)
       ↓
E2B Tool (generate-stock-report)
       ↓
Python Sandbox
├── yfinance: 주가 데이터 수집
├── matplotlib: 차트 생성
└── fpdf: PDF 생성
       ↓
Base64 PDF → 브라우저 다운로드
```

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- E2B API Key ([e2b.dev](https://e2b.dev)에서 발급)
- Azure OpenAI API Key

### Installation

```bash
# 의존성 설치
pnpm install

# 환경 변수 설정
cp .env.example .env
# .env 파일에 API 키 입력
```

### Environment Variables

```env
E2B_API_KEY=e2b_...
AZURE_OPENAI_API_ENDPOINT=https://your-resource.openai.azure.com
AZURE_OPENAI_API_MODEL=gpt-4.1-mini
AZURE_OPENAI_API_KEY=your-api-key
```

### Run Development Server

```bash
pnpm dev
```

http://localhost:3000 에서 확인

## Usage

1. 브라우저에서 http://localhost:3000 접속
2. 티커 심볼 입력 (예: `AAPL`, `MSFT`, `NVDA`)
3. "Generate PDF Report" 버튼 클릭
4. 1-2분 대기 후 PDF 자동 다운로드

## Project Structure

```
├── app/
│   ├── api/analyze/
│   │   └── route.ts          # API 엔드포인트
│   └── page.tsx              # 메인 UI
├── mastra/
│   ├── index.ts              # Mastra 인스턴스
│   ├── agents/
│   │   └── stock-analyst.ts  # 주식 분석 에이전트
│   └── tools/
│       └── generate-report.ts # PDF 생성 도구
└── lib/
    └── python-code.ts        # E2B용 Python 코드 템플릿
```

## Generated Report Contents

| 항목 | 설명 |
|------|------|
| Company Name | 회사명 |
| Current Price | 현재 주가 |
| Market Cap | 시가총액 |
| P/E Ratio | 주가수익비율 |
| 52-Week High/Low | 52주 최고/최저가 |
| 1-Year Change | 1년 수익률 |
| Avg Daily Volume | 평균 거래량 |
| Price Chart | 1년 가격 추이 차트 |

## Roadmap

- [x] **Phase 1 (MVP)**: 기본 PDF 생성 (영문, fpdf)
- [ ] **Phase 2**: WeasyPrint로 예쁜 PDF 디자인
- [ ] **Phase 2**: 한글 폰트 지원 (NanumGothic)
- [ ] **Phase 2**: 기술적 지표 추가 (RSI, MACD, MA)
- [ ] **Phase 2**: LLM 분석 텍스트 통합

## License

MIT