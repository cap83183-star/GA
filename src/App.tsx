import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';

type Judgment = '합격' | '보충시험' | '불합격';

interface CalculationResult {
  baseScore: number;
  bonusScore: number;
  passingScore: number;
  totalScore: number;
  judgment: Judgment;
  shortfall: number;
}

interface FieldErrors {
  baseScore: boolean;
  bonusScore: boolean;
  passingScore: boolean;
}

function formatNumber(value: number): string {
  const rounded = Math.round(value * 10000) / 10000;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

function parseNonNegativeNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

export default function App() {
  const [baseScoreInput, setBaseScoreInput] = useState('');
  const [bonusScoreInput, setBonusScoreInput] = useState('');
  const [passingScoreInput, setPassingScoreInput] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({
    baseScore: false,
    bonusScore: false,
    passingScore: false,
  });
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const baseScore = parseNonNegativeNumber(baseScoreInput);
    const bonusScore = parseNonNegativeNumber(bonusScoreInput);
    const passingScore = parseNonNegativeNumber(passingScoreInput);

    const nextFieldErrors: FieldErrors = {
      baseScore: baseScore === null,
      bonusScore: bonusScore === null,
      passingScore: passingScore === null,
    };

    if (
      nextFieldErrors.baseScore ||
      nextFieldErrors.bonusScore ||
      nextFieldErrors.passingScore ||
      baseScore === null ||
      bonusScore === null ||
      passingScore === null
    ) {
      setFieldErrors(nextFieldErrors);
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    const totalScore = Math.round((baseScore + bonusScore) * 10000) / 10000;
    const supplementalFloor = Math.round((passingScore - 10) * 10000) / 10000;

    let judgment: Judgment;
    if (totalScore >= passingScore) {
      judgment = '합격';
    } else if (totalScore >= supplementalFloor) {
      judgment = '보충시험';
    } else {
      judgment = '불합격';
    }

    const shortfall =
      judgment === '합격'
        ? 0
        : Math.round((passingScore - totalScore) * 10000) / 10000;

    setFieldErrors({
      baseScore: false,
      bonusScore: false,
      passingScore: false,
    });
    setErrorMessage(null);
    setResult({
      baseScore,
      bonusScore,
      passingScore,
      totalScore,
      judgment,
      shortfall,
    });
  };

  const handleReset = () => {
    setBaseScoreInput('');
    setBonusScoreInput('');
    setPassingScoreInput('');
    setErrorMessage(null);
    setFieldErrors({
      baseScore: false,
      bonusScore: false,
      passingScore: false,
    });
    setResult(null);
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: false }));
    }
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const renderJudgmentMeta = (judgment: Judgment) => {
    if (judgment === '합격') {
      return {
        icon: <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" aria-hidden="true" />,
        containerClass: 'bg-emerald-50 border-emerald-200 text-emerald-950',
        labelClass: 'text-emerald-700',
        description: '총점이 합격 기준 점수 이상입니다.',
      };
    }
    if (judgment === '보충시험') {
      return {
        icon: <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0" aria-hidden="true" />,
        containerClass: 'bg-amber-50 border-amber-200 text-amber-950',
        labelClass: 'text-amber-700',
        description: '합격 기준 점수 -10점 이상, 합격 기준 점수 미만 구간입니다.',
      };
    }
    return {
      icon: <XCircle className="w-6 h-6 text-red-700 shrink-0" aria-hidden="true" />,
      containerClass: 'bg-red-50 border-red-200 text-red-950',
      labelClass: 'text-red-700',
      description: '총점이 합격 기준 점수 -10점보다 낮습니다.',
    };
  };

  const scaleMetrics = (() => {
    if (!result) return null;
    const minPass = Math.max(0, result.passingScore - 10);
    const maxAxis = Math.max(result.passingScore + 20, result.totalScore + 10, 100);
    const clampPercent = (val: number) =>
      Math.min(100, Math.max(0, (val / maxAxis) * 100));

    return {
      minPass,
      maxAxis,
      supplementalPct: clampPercent(minPass),
      passingPct: clampPercent(result.passingScore),
      totalPct: clampPercent(result.totalScore),
    };
  })();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            합격 점수 계산기 (A형)
          </h1>
          <span className="text-xs sm:text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자: 박서희
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <section
            aria-labelledby="input-section-title"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7"
          >
            <div className="pb-5 mb-6 border-b border-slate-100">
              <h2
                id="input-section-title"
                className="text-lg font-semibold text-slate-900"
              >
                점수 입력
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                0 이상의 숫자를 입력한 뒤 계산하기 버튼을 누르세요.
              </p>
            </div>

            <form onSubmit={handleCalculate} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="base-score"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  기본점수
                </label>
                <div className="relative">
                  <input
                    id="base-score"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    placeholder="예: 65"
                    value={baseScoreInput}
                    onChange={(e) => {
                      setBaseScoreInput(e.target.value);
                      clearFieldError('baseScore');
                    }}
                    aria-invalid={fieldErrors.baseScore}
                    className={`w-full rounded-lg border px-3.5 py-2.5 pr-10 text-base font-numeric text-slate-900 bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      fieldErrors.baseScore
                        ? 'border-red-400 bg-red-50/40 focus-visible:ring-red-600'
                        : 'border-slate-300 hover:border-slate-400'
                    }`}
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    점
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="bonus-score"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  가산점
                </label>
                <div className="relative">
                  <input
                    id="bonus-score"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    placeholder="예: 5"
                    value={bonusScoreInput}
                    onChange={(e) => {
                      setBonusScoreInput(e.target.value);
                      clearFieldError('bonusScore');
                    }}
                    aria-invalid={fieldErrors.bonusScore}
                    className={`w-full rounded-lg border px-3.5 py-2.5 pr-10 text-base font-numeric text-slate-900 bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      fieldErrors.bonusScore
                        ? 'border-red-400 bg-red-50/40 focus-visible:ring-red-600'
                        : 'border-slate-300 hover:border-slate-400'
                    }`}
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    점
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="passing-score"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  합격 기준 점수
                </label>
                <div className="relative">
                  <input
                    id="passing-score"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    placeholder="예: 70"
                    value={passingScoreInput}
                    onChange={(e) => {
                      setPassingScoreInput(e.target.value);
                      clearFieldError('passingScore');
                    }}
                    aria-invalid={fieldErrors.passingScore}
                    className={`w-full rounded-lg border px-3.5 py-2.5 pr-10 text-base font-numeric text-slate-900 bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      fieldErrors.passingScore
                        ? 'border-red-400 bg-red-50/40 focus-visible:ring-red-600'
                        : 'border-slate-300 hover:border-slate-400'
                    }`}
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    점
                  </span>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 active:bg-sky-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
                >
                  <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>계산하기</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>초기화</span>
                </button>
              </div>
            </form>
          </section>

          <section
            aria-labelledby="result-section-title"
            aria-live="polite"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-7"
          >
            <div className="pb-5 mb-6 border-b border-slate-100 flex items-baseline justify-between gap-4">
              <h2
                id="result-section-title"
                className="text-lg font-semibold text-slate-900"
              >
                판정 결과
              </h2>
              <span className="text-xs text-slate-500 whitespace-nowrap">
                총점 = 기본점수 + 가산점
              </span>
            </div>

            {errorMessage ? (
              <div className="py-10 px-4 text-center border border-red-200 bg-red-50/70 rounded-lg">
                <AlertCircle
                  className="w-9 h-9 text-red-600 mx-auto mb-3"
                  aria-hidden="true"
                />
                <p className="text-base font-semibold text-red-800">
                  {errorMessage}
                </p>
                <p className="mt-1.5 text-sm text-red-700">
                  빈칸이 있거나 음수가 입력된 항목을 0 이상의 숫자로 수정해 주세요.
                </p>
              </div>
            ) : result && scaleMetrics ? (
              <div className="space-y-6">
                {(() => {
                  const meta = renderJudgmentMeta(result.judgment);
                  return (
                    <div
                      className={`rounded-lg border p-5 sm:p-6 ${meta.containerClass}`}
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                        <div>
                          <div className="text-xs font-medium text-slate-600 mb-1">
                            총점
                          </div>
                          <div className="text-3xl sm:text-4xl font-bold font-numeric tracking-tight text-slate-900">
                            {formatNumber(result.totalScore)}
                            <span className="text-lg font-medium text-slate-600 ml-1">
                              점
                            </span>
                          </div>
                          <div className="mt-1.5 text-xs text-slate-600 font-numeric">
                            기본 {formatNumber(result.baseScore)}점 + 가산{' '}
                            {formatNumber(result.bonusScore)}점
                          </div>
                        </div>

                        <div className="sm:border-l sm:border-slate-900/10 sm:pl-6">
                          <div className="text-xs font-medium text-slate-600 mb-1.5">
                            최종 판정
                          </div>
                          <div className="flex items-center gap-2.5">
                            {meta.icon}
                            <span
                              className={`text-2xl sm:text-3xl font-bold tracking-tight ${meta.labelClass}`}
                            >
                              {result.judgment}
                            </span>
                          </div>
                          {result.judgment !== '합격' ? (
                            <p className="mt-2 text-sm font-semibold text-slate-900">
                              합격까지{' '}
                              <span className="font-numeric underline decoration-2 underline-offset-4">
                                {formatNumber(result.shortfall)}
                              </span>
                              점 부족
                            </p>
                          ) : (
                            <p className="mt-2 text-sm text-emerald-800">
                              {meta.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>점수 구간 위치</span>
                    <span className="font-numeric">
                      합격 기준 {formatNumber(result.passingScore)}점
                    </span>
                  </div>

                  <div className="relative pt-6 pb-7">
                    <div className="h-3 w-full rounded-md overflow-hidden flex border border-slate-200 bg-slate-100">
                      <div
                        style={{ width: `${scaleMetrics.supplementalPct}%` }}
                        className="bg-red-200 h-full transition-all duration-200"
                        title="불합격 구간"
                      />
                      <div
                        style={{
                          width: `${Math.max(
                            0,
                            scaleMetrics.passingPct - scaleMetrics.supplementalPct
                          )}%`,
                        }}
                        className="bg-amber-200 h-full transition-all duration-200"
                        title="보충시험 구간"
                      />
                      <div
                        style={{
                          width: `${Math.max(0, 100 - scaleMetrics.passingPct)}%`,
                        }}
                        className="bg-emerald-200 h-full transition-all duration-200"
                        title="합격 구간"
                      />
                    </div>

                    <div
                      style={{ left: `${scaleMetrics.totalPct}%` }}
                      className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-200"
                    >
                      <span
                        className={`text-xs font-semibold font-numeric text-slate-900 whitespace-nowrap ${
                          scaleMetrics.totalPct < 10
                            ? 'translate-x-4'
                            : scaleMetrics.totalPct > 90
                              ? '-translate-x-4'
                              : ''
                        }`}
                      >
                        총점 {formatNumber(result.totalScore)}
                      </span>
                      <span className="w-0.5 h-5 bg-slate-900 mt-0.5" />
                    </div>

                    {result.passingScore > 10 && (
                      <div
                        style={{ left: `${scaleMetrics.supplementalPct}%` }}
                        className="absolute bottom-0 -translate-x-1/2 text-[11px] font-numeric text-slate-500 whitespace-nowrap"
                      >
                        {formatNumber(result.passingScore - 10)}점
                      </div>
                    )}
                    <div
                      style={{ left: `${scaleMetrics.passingPct}%` }}
                      className="absolute bottom-0 -translate-x-1/2 text-[11px] font-semibold font-numeric text-slate-700 whitespace-nowrap"
                    >
                      기준 {formatNumber(result.passingScore)}점
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-3 text-xs text-slate-600">
                  <div>
                    <div className="font-semibold text-emerald-700">합격</div>
                    <div className="mt-0.5 font-numeric">
                      {formatNumber(result.passingScore)}점 이상
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-amber-700">보충시험</div>
                    <div className="mt-0.5 font-numeric">
                      {formatNumber(result.passingScore - 10)}점 이상 ~ 미만
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-red-700">불합격</div>
                    <div className="mt-0.5 font-numeric">
                      {formatNumber(result.passingScore - 10)}점 미만
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-10 px-4 text-center">
                <p className="text-sm font-medium text-slate-700">
                  왼쪽 입력칸에 점수를 입력하고 &lsquo;계산하기&rsquo; 버튼을 눌러주세요.
                </p>
                <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left text-xs text-slate-600">
                  <div>
                    <div className="font-semibold text-emerald-700">합격</div>
                    <p className="mt-1">총점이 합격 기준 점수 이상일 때</p>
                  </div>
                  <div>
                    <div className="font-semibold text-amber-700">보충시험</div>
                    <p className="mt-1">
                      총점이 (합격 기준 - 10)점 이상이고 합격 기준 미만일 때
                    </p>
                  </div>
                  <div>
                    <div className="font-semibold text-red-700">불합격</div>
                    <p className="mt-1">총점이 (합격 기준 - 10)점보다 낮을 때</p>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
