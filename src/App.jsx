import { useMemo, useState } from 'react';

const riskProfiles = {
  conservador: {
    label: 'Conservador',
    expectedReturn: 0.09,
    volatility: 0.06,
    allocation: {
      'Renda Fixa': {
        percent: 70,
        assets: ['Tesouro Selic', 'CDB 110% CDI', 'LCI/LCA 95% CDI']
      },
      'Fiis': {
        percent: 20,
        assets: ['HGLG11', 'KNRI11', 'XPLG11']
      },
      'Etf Internacional': {
        percent: 10,
        assets: ['IVVB11', 'SPXI11', 'NASD11']
      }
    }
  },
  moderado: {
    label: 'Moderado',
    expectedReturn: 0.13,
    volatility: 0.13,
    allocation: {
      'Renda Fixa': {
        percent: 35,
        assets: ['Tesouro IPCA+', 'Debêntures Incentivadas', 'CDB Prefixado']
      },
      'Ações BR': {
        percent: 25,
        assets: ['ITUB4', 'WEGE3', 'TAEE11']
      },
      'Fiis': {
        percent: 15,
        assets: ['VISC11', 'MXRF11', 'RBRP11']
      },
      'Etf Internacional': {
        percent: 20,
        assets: ['IVVB11', 'WRLD11', 'ECOO11']
      },
      Criptomoedas: {
        percent: 5,
        assets: ['BTC', 'ETH']
      }
    }
  },
  arrojado: {
    label: 'Arrojado',
    expectedReturn: 0.18,
    volatility: 0.23,
    allocation: {
      'Ações BR': {
        percent: 35,
        assets: ['PETR4', 'PRIO3', 'B3SA3']
      },
      'Fiis': {
        percent: 10,
        assets: ['VILG11', 'BRCO11', 'HCTR11']
      },
      'Etf Internacional': {
        percent: 25,
        assets: ['NDIV11', 'TECH11', 'WRLD11']
      },
      Criptomoedas: {
        percent: 20,
        assets: ['BTC', 'ETH', 'SOL']
      },
      'Renda Fixa': {
        percent: 10,
        assets: ['Tesouro Selic', 'CDB 102% CDI']
      }
    }
  }
};

const categories = ['Ações BR', 'Fiis', 'Etf Internacional', 'Criptomoedas', 'Renda Fixa'];

const questions = [
  {
    text: 'Qual o objetivo principal do investimento?',
    answers: [
      { label: 'Preservar capital', points: 1 },
      { label: 'Crescimento gradual', points: 2 },
      { label: 'Maximizar retorno', points: 3 }
    ]
  },
  {
    text: 'Como você reage a uma queda de 15% na carteira?',
    answers: [
      { label: 'Resgato boa parte', points: 1 },
      { label: 'Aguardo recuperação', points: 2 },
      { label: 'Aproveito para comprar mais', points: 3 }
    ]
  },
  {
    text: 'Qual prazo de investimento mais comum para você?',
    answers: [
      { label: 'Até 2 anos', points: 1 },
      { label: 'De 2 a 5 anos', points: 2 },
      { label: 'Acima de 5 anos', points: 3 }
    ]
  },
  {
    text: 'Quanto do patrimônio mensal pretende investir em ativos voláteis?',
    answers: [
      { label: 'Até 10%', points: 1 },
      { label: 'Entre 10% e 30%', points: 2 },
      { label: 'Acima de 30%', points: 3 }
    ]
  }
];

function classifyProfile(score) {
  if (score <= 6) return 'conservador';
  if (score <= 9) return 'moderado';
  return 'arrojado';
}

function AllocationBars({ allocation }) {
  return (
    <div className="allocation-bars">
      {Object.entries(allocation).map(([category, details]) => (
        <div key={category} className="bar-row">
          <div className="bar-label">{category}</div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${details.percent}%` }} />
          </div>
          <strong>{details.percent}%</strong>
        </div>
      ))}
    </div>
  );
}

function RiskReturnChart({ profile, amount, years }) {
  const points = useMemo(() => {
    const values = [];
    let current = amount;
    for (let i = 0; i <= years; i += 1) {
      const optimistic = current * (1 + profile.expectedReturn + profile.volatility / 2);
      const pessimistic = current * (1 + profile.expectedReturn - profile.volatility / 2);
      values.push({ year: i, central: current, optimistic, pessimistic });
      current *= 1 + profile.expectedReturn;
    }
    return values;
  }, [amount, years, profile]);

  const maxValue = Math.max(...points.map((item) => item.optimistic));
  const chartHeight = 220;
  const chartWidth = 580;

  const linePath = (key) =>
    points
      .map((point, index) => {
        const x = (index / (points.length - 1 || 1)) * chartWidth;
        const y = chartHeight - (point[key] / maxValue) * chartHeight;
        return `${index === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ');

  return (
    <div className="chart-wrapper">
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 20}`} role="img" aria-label="Simulação de retorno e risco">
        <path d={linePath('optimistic')} className="line optimistic" />
        <path d={linePath('central')} className="line central" />
        <path d={linePath('pessimistic')} className="line pessimistic" />
        {points.map((point, index) => {
          const x = (index / (points.length - 1 || 1)) * chartWidth;
          return (
            <text key={point.year} x={x} y={chartHeight + 14} className="axis-label" textAnchor="middle">
              {point.year}a
            </text>
          );
        })}
      </svg>
      <div className="legend">
        <span><i className="dot optimistic" /> Cenário otimista</span>
        <span><i className="dot central" /> Cenário base</span>
        <span><i className="dot pessimistic" /> Cenário estressado</span>
      </div>
    </div>
  );
}

export default function App() {
  const [skipQuestionnaire, setSkipQuestionnaire] = useState(false);
  const [knownProfile, setKnownProfile] = useState('moderado');
  const [answers, setAnswers] = useState(Array(questions.length).fill(null));
  const [existingWallet, setExistingWallet] = useState(false);
  const [walletInput, setWalletInput] = useState({
    'Ações BR': 0,
    Fiis: 0,
    'Etf Internacional': 0,
    Criptomoedas: 0,
    'Renda Fixa': 100
  });
  const [amount, setAmount] = useState(100000);
  const [years, setYears] = useState(5);

  const score = answers.reduce((sum, value) => sum + (value || 0), 0);
  const resolvedProfile = skipQuestionnaire ? knownProfile : classifyProfile(score || 0);
  const profileData = riskProfiles[resolvedProfile];

  const walletTotal = Object.values(walletInput).reduce((sum, current) => sum + Number(current || 0), 0);

  const suitabilityDiff = categories.map((category) => {
    const current = Number(walletInput[category] || 0);
    const recommended = profileData.allocation[category]?.percent || 0;
    return { category, current, recommended, diff: recommended - current };
  });

  const handleAnswer = (questionIndex, points) => {
    setAnswers((prev) => {
      const updated = [...prev];
      updated[questionIndex] = points;
      return updated;
    });
  };

  return (
    <main className="container">
      <header>
        <p className="tag">Analista Financeiro</p>
        <h1>Programa de análise de investimentos</h1>
        <p>
          Faça o onboarding do cliente, analise a carteira atual e gere uma sugestão de alocação com
          simulação de retorno/risco para Brasil e internacional.
        </p>
      </header>

      <section className="card">
        <h2>1) Onboarding e Suitability</h2>
        <label className="switch-line">
          <input
            type="checkbox"
            checked={skipQuestionnaire}
            onChange={(event) => setSkipQuestionnaire(event.target.checked)}
          />
          Cliente já sabe o perfil (pular questionário)
        </label>

        {skipQuestionnaire ? (
          <div className="inline-field">
            <label htmlFor="profile">Perfil informado:</label>
            <select id="profile" value={knownProfile} onChange={(event) => setKnownProfile(event.target.value)}>
              {Object.entries(riskProfiles).map(([key, value]) => (
                <option value={key} key={key}>
                  {value.label}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="question-grid">
            {questions.map((question, qIndex) => (
              <div key={question.text} className="question-item">
                <h3>{question.text}</h3>
                {question.answers.map((answer) => (
                  <label key={answer.label}>
                    <input
                      type="radio"
                      name={`question-${qIndex}`}
                      checked={answers[qIndex] === answer.points}
                      onChange={() => handleAnswer(qIndex, answer.points)}
                    />
                    {answer.label}
                  </label>
                ))}
              </div>
            ))}
          </div>
        )}

        <div className="result-pill">
          Perfil identificado: <strong>{profileData.label}</strong>
        </div>
      </section>

      <section className="grid-two">
        <div className="card">
          <h2>2) Carteira atual</h2>
          <label className="switch-line">
            <input
              type="checkbox"
              checked={existingWallet}
              onChange={(event) => setExistingWallet(event.target.checked)}
            />
            Cliente já possui carteira para análise
          </label>

          {existingWallet ? (
            <div className="wallet-grid">
              {categories.map((category) => (
                <label key={category}>
                  {category} (%)
                  <input
                    type="number"
                    value={walletInput[category]}
                    min="0"
                    max="100"
                    onChange={(event) =>
                      setWalletInput((prev) => ({
                        ...prev,
                        [category]: Number(event.target.value)
                      }))
                    }
                  />
                </label>
              ))}
              <p className={walletTotal === 100 ? 'ok' : 'warning'}>
                Soma atual: {walletTotal}% {walletTotal === 100 ? '✓' : '(ideal: 100%)'}
              </p>
            </div>
          ) : (
            <p>A carteira será criada do zero com base na alocação sugerida para o perfil.</p>
          )}

          {existingWallet && (
            <table>
              <thead>
                <tr>
                  <th>Categoria</th>
                  <th>Atual</th>
                  <th>Sugerido</th>
                  <th>Ajuste</th>
                </tr>
              </thead>
              <tbody>
                {suitabilityDiff.map((row) => (
                  <tr key={row.category}>
                    <td>{row.category}</td>
                    <td>{row.current}%</td>
                    <td>{row.recommended}%</td>
                    <td className={row.diff > 0 ? 'positive' : row.diff < 0 ? 'negative' : ''}>
                      {row.diff > 0 ? '+' : ''}
                      {row.diff}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <h2>3) Sugestão de carteira por perfil</h2>
          <AllocationBars allocation={profileData.allocation} />
          <div className="assets-list">
            {Object.entries(profileData.allocation).map(([category, details]) => (
              <article key={category}>
                <h3>
                  {category} <small>{details.percent}%</small>
                </h3>
                <ul>
                  {details.assets.map((asset) => (
                    <li key={asset}>{asset}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="note">
            Categorias sem aderência ao perfil são removidas automaticamente (ex.: cripto no perfil conservador).
          </p>
        </div>
      </section>

      <section className="card">
        <h2>4) Simulador de retorno e risco</h2>
        <div className="sim-grid">
          <label>
            Capital inicial (R$)
            <input type="number" min="1000" value={amount} onChange={(event) => setAmount(Number(event.target.value))} />
          </label>
          <label>
            Horizonte (anos)
            <input type="number" min="1" max="30" value={years} onChange={(event) => setYears(Number(event.target.value))} />
          </label>
        </div>
        <RiskReturnChart profile={profileData} amount={amount} years={years} />
      </section>
    </main>
  );
}
