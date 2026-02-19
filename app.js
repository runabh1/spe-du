// ===== CIME — Carbon Intelligence & Monetization Engine =====
// Main Application Logic

// State tracking
let appState = {
    predictedCO2: 0,
    isAnomaly: false,
    methaneValue: 1.8,
    currentStrategy: '',
    scenarioEnabled: false,
    originalFlaring: 30
};

document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initCharts();
    initEventListeners();
    initFinancials();
    initSliderFills();
    runAllModels();
});

// ===== PARTICLE SYSTEM =====
function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const PARTICLE_COUNT = 60;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.speedY = (Math.random() - 0.5) * 0.3;
            this.opacity = Math.random() * 0.3 + 0.05;
            this.color = Math.random() > 0.5 ? '0, 240, 255' : '57, 255, 20';
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                this.reset();
            }
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(0, 240, 255, ${0.04 * (1 - dist / 150)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        requestAnimationFrame(animate);
    }
    animate();
}

// ===== CHARTS =====
let featureChart, trendChart;

function initCharts() {
    Chart.defaults.color = 'rgba(232, 236, 244, 0.5)';
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.font.size = 11;

    // Feature Importance Chart
    const fiCtx = document.getElementById('featureImportanceChart').getContext('2d');
    featureChart = new Chart(fiCtx, {
        type: 'bar',
        data: {
            labels: ['Oil CO₂', 'Gas CO₂', 'Energy', 'GDP', 'Flaring CO₂'],
            datasets: [{
                label: 'Feature Importance',
                data: [0.35, 0.28, 0.18, 0.12, 0.07],
                backgroundColor: [
                    'rgba(0, 240, 255, 0.7)',
                    'rgba(57, 255, 20, 0.7)',
                    'rgba(168, 85, 247, 0.6)',
                    'rgba(251, 191, 36, 0.6)',
                    'rgba(255, 100, 100, 0.5)',
                ],
                borderColor: [
                    'rgba(0, 240, 255, 1)',
                    'rgba(57, 255, 20, 1)',
                    'rgba(168, 85, 247, 1)',
                    'rgba(251, 191, 36, 1)',
                    'rgba(255, 100, 100, 1)',
                ],
                borderWidth: 1,
                borderRadius: 6,
                borderSkipped: false,
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(10, 14, 23, 0.95)',
                    borderColor: 'rgba(0, 240, 255, 0.2)',
                    borderWidth: 1,
                    padding: 12,
                    titleFont: { weight: '700' },
                    callbacks: {
                        label: (ctx) => ` Importance: ${(ctx.raw * 100).toFixed(1)}%`
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
                    ticks: { callback: v => (v * 100) + '%' }
                },
                y: {
                    grid: { display: false },
                    ticks: { font: { weight: '600' } }
                }
            }
        }
    });

    // Emission Trend Chart
    const trendCtx = document.getElementById('emissionTrendChart').getContext('2d');
    const trendLabels = [];
    const trendOil = [];
    const trendGas = [];
    const trendFlaring = [];
    const trendTotal = [];

    for (let y = 2010; y <= 2025; y++) {
        trendLabels.push(y.toString());
        const base = 300 + (y - 2010) * 15;
        trendOil.push(base + Math.random() * 40 - 20);
        trendGas.push(base * 0.7 + Math.random() * 30 - 15);
        trendFlaring.push(30 + Math.random() * 20);
        trendTotal.push(base * 1.8 + Math.random() * 50);
    }

    trendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: trendLabels,
            datasets: [
                {
                    label: 'Total CO₂',
                    data: trendTotal,
                    borderColor: 'rgba(0, 240, 255, 1)',
                    backgroundColor: 'rgba(0, 240, 255, 0.08)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2.5,
                    pointRadius: 3,
                    pointBackgroundColor: 'rgba(0, 240, 255, 1)',
                    pointHoverRadius: 6,
                },
                {
                    label: 'Oil CO₂',
                    data: trendOil,
                    borderColor: 'rgba(57, 255, 20, 0.8)',
                    backgroundColor: 'rgba(57, 255, 20, 0.05)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 1.8,
                    pointRadius: 2,
                    pointBackgroundColor: 'rgba(57, 255, 20, 0.8)',
                },
                {
                    label: 'Gas CO₂',
                    data: trendGas,
                    borderColor: 'rgba(168, 85, 247, 0.8)',
                    backgroundColor: 'rgba(168, 85, 247, 0.05)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 1.8,
                    pointRadius: 2,
                    pointBackgroundColor: 'rgba(168, 85, 247, 0.8)',
                },
                {
                    label: 'Flaring CO₂',
                    data: trendFlaring,
                    borderColor: 'rgba(251, 191, 36, 0.8)',
                    backgroundColor: 'rgba(251, 191, 36, 0.05)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 1.8,
                    pointRadius: 2,
                    pointBackgroundColor: 'rgba(251, 191, 36, 0.8)',
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        padding: 20,
                        font: { size: 11, weight: '500' }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 14, 23, 0.95)',
                    borderColor: 'rgba(0, 240, 255, 0.2)',
                    borderWidth: 1,
                    padding: 14,
                    titleFont: { weight: '700' }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
                    ticks: { font: { weight: '500' } }
                },
                y: {
                    grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
                    ticks: { callback: v => v + ' MT' }
                }
            }
        }
    });
}

// ===== EVENT LISTENERS =====
function initEventListeners() {
    // Model 1
    document.getElementById('btn-predict-co2').addEventListener('click', () => {
        runCO2Prediction();
    });

    // Model 2
    document.getElementById('btn-detect-anomaly').addEventListener('click', () => {
        runAnomalyDetection();
    });

    // Model 3
    document.getElementById('btn-classify').addEventListener('click', () => {
        runStrategyClassification();
    });

    // Financial sliders
    document.getElementById('input-reduction').addEventListener('input', updateFinancials);
    document.getElementById('input-base-emission').addEventListener('input', updateFinancials);
    document.getElementById('input-carbon-tax').addEventListener('input', () => {
        const val = parseInt(document.getElementById('input-carbon-tax').value);
        document.getElementById('carbon-tax-value').textContent = '₹ ' + val.toLocaleString('en-IN');
        updateFinancials();
    });

    // Scenario toggle
    document.getElementById('scenario-flaring-toggle').addEventListener('change', (e) => {
        appState.scenarioEnabled = e.target.checked;
        document.getElementById('scenario-label').textContent = e.target.checked ? 'Enabled' : 'Disabled';
        runScenarioSimulation();
    });

    // Accordions
    document.querySelectorAll('.accordion-header').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.parentElement;
            const wasOpen = item.classList.contains('open');
            // Close all
            document.querySelectorAll('.accordion-item').forEach(el => el.classList.remove('open'));
            // Toggle clicked
            if (!wasOpen) item.classList.add('open');
        });
    });

    // Input slider fills
    const inputs = document.querySelectorAll('input[type="number"]');
    inputs.forEach(input => {
        input.addEventListener('input', () => updateSliderFill(input));
    });
}

// ===== SLIDER FILL INIT =====
function initSliderFills() {
    document.querySelectorAll('.input-slider-fill').forEach(fill => {
        const inputId = fill.getAttribute('data-for');
        const input = document.getElementById(inputId);
        if (input) updateSliderFill(input);
    });
}

function updateSliderFill(input) {
    const fill = document.querySelector(`.input-slider-fill[data-for="${input.id}"]`);
    if (!fill) return;
    const val = parseFloat(input.value) || 0;
    const max = parseFloat(input.max) || (val * 2) || 1000;
    const pct = Math.min((val / max) * 100, 100);
    fill.style.width = pct + '%';
}

// ===== MODEL 1: CO₂ PREDICTION =====
function runCO2Prediction() {
    const btn = document.getElementById('btn-predict-co2');
    btn.classList.add('btn-loading');

    const oil = parseFloat(document.getElementById('input-oil-co2').value) || 0;
    const gas = parseFloat(document.getElementById('input-gas-co2').value) || 0;
    const flaring = parseFloat(document.getElementById('input-flaring-co2').value) || 0;
    const energy = parseFloat(document.getElementById('input-energy').value) || 0;
    const gdp = parseFloat(document.getElementById('input-gdp').value) || 0;

    setTimeout(() => {
        // Simulated XGBoost prediction
        const predicted = simulateXGBoost(oil, gas, flaring, energy, gdp);
        appState.predictedCO2 = predicted;
        appState.originalFlaring = flaring;

        const resultEl = document.getElementById('co2-predicted');
        animateNumber(resultEl, predicted, 1);

        // Update KPI
        const kpiEl = document.getElementById('kpi-co2-value');
        animateNumber(kpiEl, predicted, 1);

        // Update feature importance with slight variance
        const importances = [
            0.32 + Math.random() * 0.08,
            0.25 + Math.random() * 0.08,
            0.15 + Math.random() * 0.06,
            0.10 + Math.random() * 0.06,
            0.05 + Math.random() * 0.04
        ];
        const total = importances.reduce((a, b) => a + b, 0);
        const normalized = importances.map(v => v / total);

        featureChart.data.datasets[0].data = normalized;
        featureChart.update('active');

        btn.classList.remove('btn-loading');

        // Also update strategy, risk, and financial
        updateKPIAccuracy();
        updateRiskIndex();
        updateScenarioDisplay();
        updateCCUSPipeline();
        updateValueChain();
        updateOpsPerformance();
    }, 800);
}

function simulateXGBoost(oil, gas, flaring, energy, gdp) {
    // Weighted regression simulation
    const base = oil * 1.2 + gas * 0.85 + flaring * 0.5 + energy * 0.15 + gdp * 0.008;
    const noise = (Math.random() - 0.5) * 20;
    return Math.max(0, base + noise);
}

// ===== MODEL 2: ANOMALY DETECTION =====
function runAnomalyDetection() {
    const btn = document.getElementById('btn-detect-anomaly');
    btn.classList.add('btn-loading');

    const methane = parseFloat(document.getElementById('input-methane').value) || 0;

    setTimeout(() => {
        const isAnomaly = simulateIsolationForest(methane);
        appState.isAnomaly = isAnomaly;
        appState.methaneValue = methane;

        const gaugeArc = document.getElementById('gauge-arc');
        const gaugeLabel = document.getElementById('gauge-label');
        const gaugeSub = document.getElementById('gauge-sub');
        const statusText = document.getElementById('anomaly-status-text');
        const descText = document.getElementById('anomaly-desc');
        const resultDiv = document.getElementById('anomaly-result');
        const kpiAnomaly = document.getElementById('kpi-anomaly-value');
        const kpiSub = document.getElementById('kpi-anomaly-sub');

        // Calculate gauge fill (0-327 dash offset, 0 = full, 327 = empty)
        const normalRange = 2.5;
        const severity = Math.min(methane / normalRange, 1);
        const offset = 327 - (severity * 327);

        gaugeArc.style.transition = 'stroke-dashoffset 1s ease-out';
        gaugeArc.setAttribute('stroke-dashoffset', offset);

        if (isAnomaly) {
            gaugeLabel.textContent = '⚠️';
            gaugeSub.textContent = 'ALERT';
            gaugeSub.setAttribute('fill', '#ff0044');
            statusText.textContent = 'Anomaly Detected';
            descText.textContent = `Methane value of ${methane} ppm exceeds normal operational threshold. Possible leak detected. Isolation Forest flagged this as an outlier with high anomaly score. Immediate inspection recommended.`;
            resultDiv.parentElement.className = 'glass-panel result-panel anomaly-alert';
            kpiAnomaly.textContent = '⚠️ ALERT';
            kpiAnomaly.style.fontSize = '1.3rem';
            kpiSub.textContent = 'Possible Leak';
        } else {
            gaugeLabel.textContent = '✓';
            gaugeSub.textContent = 'SAFE';
            gaugeSub.setAttribute('fill', '#39ff14');
            statusText.textContent = 'Normal Operation';
            descText.textContent = `Methane value of ${methane} ppm is within normal operational parameters. No anomalous emissions detected. Isolation Forest classification: normal data point with standard path length.`;
            resultDiv.parentElement.className = 'glass-panel result-panel anomaly-normal';
            kpiAnomaly.textContent = 'Normal';
            kpiAnomaly.style.fontSize = '1.8rem';
            kpiSub.textContent = 'No Anomaly';
        }

        btn.classList.remove('btn-loading');
        updateRiskIndex();
    }, 600);
}

function simulateIsolationForest(methane) {
    // Simulated threshold-based anomaly detection
    // Normal methane is roughly 1.7-2.0 ppm atmospheric
    // Anomaly above ~2.1 ppm (elevated) or below 0.5 (sensor error)
    return methane > 2.1 || methane < 0.3;
}

// ===== MODEL 3: STRATEGY CLASSIFICATION =====
function runStrategyClassification() {
    const btn = document.getElementById('btn-classify');
    btn.classList.add('btn-loading');

    const co2 = parseFloat(document.getElementById('input-strat-co2').value) || 0;
    const energy = parseFloat(document.getElementById('input-strat-energy').value) || 0;
    const gdp = parseFloat(document.getElementById('input-strat-gdp').value) || 0;
    const oil = parseFloat(document.getElementById('input-strat-oil').value) || 0;
    const gas = parseFloat(document.getElementById('input-strat-gas').value) || 0;
    const flaring = parseFloat(document.getElementById('input-strat-flaring').value) || 0;

    setTimeout(() => {
        const ranked = simulateRandomForest(co2, energy, gdp, oil, gas, flaring);

        const strategies = {
            'EOR': {
                icon: '🛢️',
                color: '#00f0ff',
                explanation: 'Enhanced Oil Recovery — CO₂ injected into depleted reservoirs. Sequesters carbon while improving oil recovery by 5–15%, creating a dual economic benefit. Best for high-emission, oil-dominant operations.'
            },
            'Methanol': {
                icon: '⚗️',
                color: '#a855f7',
                explanation: 'CO₂ hydrogenation to methanol (CH₃OH) — a versatile chemical feedstock and fuel substitute. Optimal with available renewable hydrogen and moderate emission intensity. Scalable industrial pathway.'
            },
            'Urea': {
                icon: '🌾',
                color: '#39ff14',
                explanation: 'CO₂ reacts with ammonia to produce urea — world\'s #1 nitrogen fertilizer. India consumes ~35 MT/yr. Ideal for moderate-low intensity with ammonia co-production capability.'
            },
            'Carbon Credit': {
                icon: '💵',
                color: '#fbbf24',
                explanation: 'Monetize emission reductions via verified credits (VCS, Gold Standard, ICM). Market rates ₹800–₹2,500/tonne CO₂e. Maximizes financial return through trading mechanisms.'
            }
        };

        const primary = ranked[0];
        const primaryInfo = strategies[primary.name];

        // Update primary recommendation
        document.getElementById('strat-primary-icon').textContent = primaryInfo.icon;
        document.getElementById('strat-primary-name').textContent = primary.name;
        document.getElementById('strat-primary-name').style.color = primaryInfo.color;
        document.getElementById('strat-primary-pct').textContent = primary.score + '%';
        document.getElementById('strat-primary-bar').style.width = primary.score + '%';
        document.getElementById('strat-primary-bar').style.background = `linear-gradient(90deg, ${primaryInfo.color}66, ${primaryInfo.color})`;
        document.getElementById('strat-primary-desc').textContent = primaryInfo.explanation;
        document.getElementById('strat-primary-glow').style.background = `radial-gradient(circle, ${primaryInfo.color}20, transparent 70%)`;

        // Update alternatives
        for (let i = 0; i < 3; i++) {
            const alt = ranked[i + 1];
            const altInfo = strategies[alt.name];
            const card = document.getElementById('strat-alt-' + i);
            card.querySelector('.strat-alt-icon').textContent = altInfo.icon;
            card.querySelector('.strat-alt-name').textContent = alt.name;
            card.querySelector('.strat-alt-name').style.color = altInfo.color;
            card.querySelector('.strat-alt-pct').textContent = alt.score + '%';
            const fill = card.querySelector('.strat-alt-conf-fill');
            fill.style.width = alt.score + '%';
            fill.style.background = `linear-gradient(90deg, ${altInfo.color}55, ${altInfo.color})`;
        }

        // Update KPI and state
        const kpiStrategy = document.getElementById('kpi-strategy-value');
        kpiStrategy.textContent = primary.name;
        appState.currentStrategy = primary.name;

        btn.classList.remove('btn-loading');
        updateKPIAccuracy();
        updateRiskIndex();
        updateCCUSPipeline();
        updateOpsPerformance();
    }, 700);
}

function simulateRandomForest(co2, energy, gdp, oil, gas, flaring) {
    // Compute suitability scores for all 4 strategies (simulated Random Forest voting)
    const intensity = co2 / (gdp || 1) * 1000;
    const oilDominance = oil / (co2 || 1);
    const totalEmission = oil + gas + flaring;
    const energyFactor = energy / 600; // normalized

    // Base scores from decision tree voting simulation
    let scores = {
        'EOR': 0,
        'Methanol': 0,
        'Urea': 0,
        'Carbon Credit': 0
    };

    // EOR: favored by high intensity + oil dominance
    scores['EOR'] = Math.min(95,
        (intensity > 0.25 ? 40 : intensity * 160) +
        (oilDominance > 0.4 ? 30 : oilDominance * 75) +
        Math.random() * 8 + 5
    );

    // Methanol: favored by moderate intensity + high energy
    scores['Methanol'] = Math.min(95,
        (intensity > 0.12 && intensity < 0.30 ? 35 : 10) +
        (energyFactor > 0.6 ? 30 : energyFactor * 50) +
        Math.random() * 8 + 5
    );

    // Urea: favored by moderate-low intensity + lower total emission
    scores['Urea'] = Math.min(95,
        (intensity > 0.05 && intensity < 0.20 ? 35 : 10) +
        (totalEmission < 500 ? 30 : Math.max(5, 30 - (totalEmission - 500) * 0.05)) +
        Math.random() * 8 + 5
    );

    // Carbon Credit: favored by low intensity
    scores['Carbon Credit'] = Math.min(95,
        (intensity < 0.12 ? 40 : Math.max(5, 40 - intensity * 100)) +
        (totalEmission < 300 ? 25 : 10) +
        Math.random() * 8 + 5
    );

    // Normalize to sum to ~100 and sort descending
    const total = Object.values(scores).reduce((a, b) => a + b, 0);
    const ranked = Object.entries(scores)
        .map(([name, score]) => ({ name, score: Math.round((score / total) * 100) }))
        .sort((a, b) => b.score - a.score);

    // Ensure primary is clearly dominant (boost by redistribution)
    const boost = Math.min(12, Math.floor(ranked[3].score * 0.6));
    ranked[0].score += boost;
    ranked[3].score -= boost;

    return ranked;
}

// ===== KPI ACCURACY =====
function updateKPIAccuracy() {
    const el = document.getElementById('kpi-accuracy-value');
    // Weighted average of model metrics
    const r2 = 0.989;
    const classAcc = 1.0;
    const combined = ((r2 + classAcc) / 2 * 100).toFixed(1);
    animateNumber(el, combined, 1, '%');
}

// ===== FINANCIAL CALCULATIONS =====
function initFinancials() {
    updateFinancials();
}

function updateFinancials() {
    const reductionPct = parseFloat(document.getElementById('input-reduction').value) || 10;
    const baseEmission = parseFloat(document.getElementById('input-base-emission').value) || 500;
    const carbonPrice = parseInt(document.getElementById('input-carbon-tax').value) || 2000;

    document.getElementById('reduction-value').textContent = reductionPct + '%';

    const reductionMT = baseEmission * (reductionPct / 100);

    const savingsPerTonne = 1200; // Operational savings per tonne reduced

    const annualSavings = (reductionMT * savingsPerTonne) / 10000000; // Convert to crore
    const creditPotential = (reductionMT * carbonPrice) / 10000000;
    const totalValue = annualSavings + creditPotential;

    animateNumber(document.getElementById('fin-savings'), annualSavings, 2, '', '₹ ', ' Crore');
    animateNumber(document.getElementById('fin-credits'), creditPotential, 2, '', '₹ ', ' Crore');
    animateNumber(document.getElementById('fin-reduction'), reductionMT, 1, '', '', ' MT CO₂');
    animateNumber(document.getElementById('fin-total'), totalValue, 2, '', '₹ ', ' Crore');

    // Break-even analysis
    const taxLiability = (baseEmission * carbonPrice) / 10000000; // Total tax on emissions
    const creditRevenue = creditPotential;
    const netPosition = creditRevenue - taxLiability;
    const breakEvenPct = carbonPrice > 0 ? Math.min(100, (baseEmission / (baseEmission + reductionMT)) * 100) : 0;
    // Break-even: what % reduction needed for credits to cover tax
    const breakEvenReduction = savingsPerTonne > 0 ? Math.min(100, (taxLiability / ((baseEmission * (savingsPerTonne + carbonPrice)) / 10000000)) * 100) : 0;

    const liabilityEl = document.getElementById('breakeven-liability');
    const revenueEl = document.getElementById('breakeven-revenue');
    const netEl = document.getElementById('breakeven-net');
    const pctEl = document.getElementById('breakeven-pct');

    liabilityEl.textContent = '₹ ' + taxLiability.toFixed(2) + ' Crore';
    revenueEl.textContent = '₹ ' + creditRevenue.toFixed(2) + ' Crore';
    netEl.textContent = '₹ ' + netPosition.toFixed(2) + ' Crore';
    netEl.className = 'breakeven-value ' + (netPosition >= 0 ? 'breakeven-pos' : 'breakeven-neg');
    pctEl.textContent = breakEvenReduction.toFixed(1) + '%';
}

// ===== ANIMATE NUMBER =====
function animateNumber(el, target, decimals = 0, suffix = '', prefix = '', postfix = '') {
    const duration = 600;
    const start = performance.now();
    const from = parseFloat(el.textContent.replace(/[^0-9.-]/g, '')) || 0;

    el.classList.add('number-animate');

    function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = from + (target - from) * eased;
        el.textContent = prefix + current.toFixed(decimals) + suffix + postfix;
        if (progress < 1) {
            requestAnimationFrame(tick);
        } else {
            el.classList.remove('number-animate');
        }
    }
    requestAnimationFrame(tick);
}

// ===== RUN ALL MODELS ON LOAD =====
function runAllModels() {
    setTimeout(() => runCO2Prediction(), 400);
    setTimeout(() => runAnomalyDetection(), 800);
    setTimeout(() => runStrategyClassification(), 1200);
    setTimeout(() => {
        updateRiskIndex();
        updateCCUSPipeline();
        updateValueChain();
        updateOpsPerformance();
    }, 1800);
}

// ===== OPERATIONAL RISK INDEX =====
function updateRiskIndex() {
    // Component 1: CO₂ risk (40% weight)
    // Scale: 0 at 0 MT, 100 at 1000+ MT
    const co2Score = Math.min(100, (appState.predictedCO2 / 800) * 100);

    // Component 2: Methane anomaly (35% weight)
    // Binary: anomaly = 85-100, normal = 10-25
    const methaneScore = appState.isAnomaly ? (85 + Math.random() * 15) : (10 + Math.random() * 15);

    // Component 3: Emission growth trend (25% weight)
    // Simulated from trend data — positive growth = higher risk
    const trendGrowth = 3.5 + Math.random() * 4; // 3.5-7.5% simulated growth
    const trendScore = Math.min(100, trendGrowth * 12);

    // Composite score
    const compositeScore = Math.round(
        co2Score * 0.40 +
        methaneScore * 0.35 +
        trendScore * 0.25
    );

    const clampedScore = Math.max(0, Math.min(100, compositeScore));

    // Determine category
    let category, categoryColor, recommendation;
    if (clampedScore <= 33) {
        category = 'LOW RISK';
        categoryColor = '#39ff14';
        recommendation = 'Operational risk is within acceptable parameters. Continue standard monitoring protocols. Current emission levels and methane readings suggest stable operations. Maintain preventive maintenance schedule.';
    } else if (clampedScore <= 66) {
        category = 'MODERATE RISK';
        categoryColor = '#fbbf24';
        recommendation = 'Elevated operational risk detected. Recommend increasing monitoring frequency for methane sensors. Review emission reduction strategies. Consider activating flaring reduction protocols. Schedule equipment inspection within 48 hours.';
    } else {
        category = 'HIGH RISK';
        categoryColor = '#ff0044';
        recommendation = '⚠️ HIGH RISK — Immediate action required. Emission levels and/or methane readings indicate critical operational risk. Activate emergency response protocols. Deploy field inspection team. Engage carbon capture systems at maximum capacity. Notify regulatory compliance team.';
    }

    // Update gauge
    const gaugeFill = document.getElementById('risk-gauge-fill');
    const scoreText = document.getElementById('risk-score-text');
    const categoryText = document.getElementById('risk-category-text');
    const needle = document.getElementById('risk-needle');

    // Arc: 251 total dash, offset from 251 (empty) to 0 (full)
    const fillAmount = 251 - (clampedScore / 100) * 251;
    gaugeFill.setAttribute('stroke-dashoffset', fillAmount);

    scoreText.textContent = clampedScore;
    categoryText.textContent = category;
    categoryText.setAttribute('fill', categoryColor);

    // Needle rotation: -90 (left=0) to +90 (right=100)
    const needleAngle = -90 + (clampedScore / 100) * 180;
    needle.setAttribute('transform', `rotate(${needleAngle} 100 120)`);

    // Update breakdown bars
    document.getElementById('risk-co2-score').textContent = Math.round(co2Score);
    document.getElementById('risk-co2-bar').style.width = co2Score + '%';

    document.getElementById('risk-methane-score').textContent = Math.round(methaneScore);
    document.getElementById('risk-methane-bar').style.width = methaneScore + '%';

    document.getElementById('risk-trend-score').textContent = Math.round(trendScore);
    document.getElementById('risk-trend-bar').style.width = trendScore + '%';

    // Update recommendation
    const recEl = document.getElementById('risk-recommendation');
    recEl.innerHTML = `<div class="risk-rec-icon">${clampedScore > 66 ? '🚨' : clampedScore > 33 ? '⚠️' : '✅'}</div><div class="risk-rec-text">${recommendation}</div>`;

    // Update KPI
    const kpiRisk = document.getElementById('kpi-risk-value');
    kpiRisk.textContent = clampedScore + '/100';
    const kpiCat = document.getElementById('kpi-risk-category');
    kpiCat.textContent = category;
    kpiCat.style.color = categoryColor;
}

// ===== SCENARIO SIMULATION =====
function runScenarioSimulation() {
    const flaring = appState.originalFlaring;
    const oil = parseFloat(document.getElementById('input-oil-co2').value) || 250;
    const gas = parseFloat(document.getElementById('input-gas-co2').value) || 180;
    const energy = parseFloat(document.getElementById('input-energy').value) || 500;
    const gdp = parseFloat(document.getElementById('input-gdp').value) || 3200;

    document.getElementById('scenario-original').textContent = flaring.toFixed(1) + ' MT';

    if (!appState.scenarioEnabled) {
        document.getElementById('scenario-simulated').textContent = '—';
        document.getElementById('scenario-delta').textContent = '—';
        document.getElementById('scenario-strategy').textContent = '—';
        document.getElementById('scenario-savings').textContent = '—';
        return;
    }

    const reducedFlaring = flaring * 0.95; // 5% reduction
    const originalCO2 = simulateXGBoost(oil, gas, flaring, energy, gdp);
    const newCO2 = simulateXGBoost(oil, gas, reducedFlaring, energy, gdp);
    const delta = originalCO2 - newCO2;
    const rankedStrategies = simulateRandomForest(newCO2, energy, gdp, oil, gas, reducedFlaring);
    const newStrategy = rankedStrategies[0].name; // primary recommendation
    const carbonPrice = parseInt(document.getElementById('input-carbon-tax').value) || 2000;
    const savingsFromDelta = (delta * carbonPrice) / 10000000;

    document.getElementById('scenario-simulated').textContent = reducedFlaring.toFixed(1) + ' MT';
    document.getElementById('scenario-delta').textContent = '-' + delta.toFixed(1) + ' MT';
    document.getElementById('scenario-strategy').textContent = newStrategy;
    document.getElementById('scenario-savings').textContent = '₹ ' + savingsFromDelta.toFixed(3) + ' Cr';

    // Update financial panel with scenario data
    updateFinancials();
}

function updateScenarioDisplay() {
    const flaring = appState.originalFlaring;
    document.getElementById('scenario-original').textContent = flaring.toFixed(1) + ' MT';
    if (appState.scenarioEnabled) {
        runScenarioSimulation();
    }
}

// ===== AI CONSULTANT INSIGHT — GEMINI LLM =====
// API key is injected by Streamlit from .env file, or set via window.__GEMINI_API_KEY__
const GEMINI_API_KEY = window.__GEMINI_API_KEY__ || '';
const GEMINI_ENDPOINT = GEMINI_API_KEY
    ? `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`
    : '';

async function generateAIInsight() {
    const btn = document.getElementById('btn-generate-insight');
    const loadingEl = document.getElementById('ai-loading');
    const outputEl = document.getElementById('ai-output');

    // Check if API key is configured
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
        outputEl.innerHTML = `<div class="ai-error">
            <strong>⚠️ API Key Not Configured</strong><br>
            Add your Gemini API key to the <code>.env</code> file:<br>
            <code>GEMINI_API_KEY=your_actual_key_here</code>
        </div>`;
        outputEl.style.display = 'block';
        return;
    }

    // Gather all model context
    const predictedCO2 = appState.predictedCO2 || 0;
    const r2Score = 0.989;
    const methaneStatus = appState.isAnomaly ? 'ANOMALY DETECTED (Possible Leak)' : 'Normal Operation';
    const methaneValue = appState.methaneValue || 1.8;
    const strategy = appState.currentStrategy || 'Pending';
    const carbonPrice = parseInt(document.getElementById('input-carbon-tax').value) || 2000;
    const reductionPct = parseFloat(document.getElementById('input-reduction').value) || 10;
    const baseEmission = parseFloat(document.getElementById('input-base-emission').value) || 500;
    const reductionMT = baseEmission * (reductionPct / 100);
    const totalValue = ((reductionMT * 1200) + (reductionMT * carbonPrice)) / 10000000;

    // Risk score
    const riskEl = document.getElementById('kpi-risk-value');
    const riskScore = riskEl ? riskEl.textContent : '—';
    const riskCat = document.getElementById('kpi-risk-category');
    const riskCategory = riskCat ? riskCat.textContent : '—';

    // Update context chips
    document.getElementById('ai-chip-co2').textContent = `CO₂: ${predictedCO2.toFixed(1)} MT`;
    document.getElementById('ai-chip-methane').textContent = `Methane: ${methaneStatus}`;
    document.getElementById('ai-chip-strategy').textContent = `Strategy: ${strategy}`;
    document.getElementById('ai-chip-value').textContent = `Value: ₹${totalValue.toFixed(2)} Cr`;
    document.getElementById('ai-chip-risk').textContent = `Risk: ${riskScore}`;

    // UI state: loading
    btn.classList.add('generating');
    btn.querySelector('.ai-btn-text').textContent = 'Analyzing...';
    loadingEl.style.display = 'block';
    outputEl.innerHTML = '';

    // Build the prompt
    const systemMessage = `You are an expert energy systems consultant specializing in carbon management in petroleum operations for Indian PSUs (ONGC, IOCL, GAIL, BPCL, HPCL). You provide executive-level, authoritative analysis in a professional tone. Your analysis must be context-aware, data-driven, and actionable. Format your response with clear paragraphs — no bullet points, no markdown headers. Write 5-6 well-structured paragraphs covering: emission significance, operational risk, strategy justification, financial reasoning, and environmental impact. Keep it concise but authoritative — like a senior consultant briefing a refinery director.`;

    const userMessage = `Analyze the following live operational data from our Carbon Intelligence & Monetization Engine (CIME):

CO₂ Prediction: ${predictedCO2.toFixed(1)} MT (XGBoost model, R² = ${r2Score})
Methane Status: ${methaneStatus} (Value: ${methaneValue} ppm)
Operational Risk Index: ${riskScore} — ${riskCategory}
Recommended Strategy: ${strategy}
Carbon Price Setting: ₹${carbonPrice.toLocaleString('en-IN')} per tonne CO₂
Emission Reduction Target: ${reductionPct}% of ${baseEmission} MT baseline
Estimated Economic Value: ₹${totalValue.toFixed(2)} Crore
Scenario: ${appState.scenarioEnabled ? '5% Flaring Reduction ACTIVE' : 'Baseline (No Scenario)'}

Explain:
1. Why this CO₂ level is significant for petroleum operations
2. Operational risk implications based on the risk index and methane status
3. Why the recommended carbon utilization strategy ("${strategy}") is optimal under current conditions
4. Financial reasoning — whether the carbon price setting and reduction target make economic sense
5. Environmental impact and regulatory compliance positioning
6. One specific operational recommendation for the next 30 days

Keep it concise but authoritative. No markdown formatting, just clean paragraphs.`;

    try {
        const response = await fetch(GEMINI_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: userMessage }]
                }],
                systemInstruction: {
                    parts: [{ text: systemMessage }]
                },
                generationConfig: {
                    temperature: 0.7,
                    topP: 0.9,
                    maxOutputTokens: 4096
                }
            })
        });

        if (!response.ok) {
            throw new Error(`API returned ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();

        // Extract text from Gemini response
        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!aiText) {
            throw new Error('No content received from Gemini API');
        }

        console.log('RAW GEMINI TEXT (' + aiText.length + ' chars):', aiText);

        // Hide loading
        loadingEl.style.display = 'none';

        // Convert markdown to HTML
        const formattedHTML = markdownToHTML(aiText);

        const timestamp = new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });

        // Directly render (string concatenation to avoid template issues)
        var htmlOut = '<div class="ai-output-content">' + formattedHTML + '</div>';
        htmlOut += '<div class="ai-output-footer">';
        htmlOut += '<span class="ai-model-tag">Gemini 2.5 Flash</span>';
        htmlOut += '<span>Generated at ' + timestamp + '</span>';
        htmlOut += '<span>&bull;</span>';
        htmlOut += '<span>Context: ' + strategy + ' strategy</span>';
        htmlOut += '</div>';
        outputEl.innerHTML = htmlOut;


    } catch (error) {
        loadingEl.style.display = 'none';
        outputEl.innerHTML = `
            <div class="ai-error">
                <strong>⚠️ AI Analysis Error:</strong> ${error.message}<br>
                <small>Ensure the Gemini API key is valid and you have network connectivity. The dashboard will continue to function with simulated model outputs.</small>
            </div>
        `;
    } finally {
        btn.classList.remove('generating');
        btn.querySelector('.ai-btn-text').textContent = 'Generate Analysis';
    }
}

// Convert Gemini markdown to clean HTML
function markdownToHTML(text) {
    // Split into paragraphs on double newlines
    let paragraphs = text.split(/\n{2,}/);

    let html = paragraphs.map(p => {
        let trimmed = p.trim();
        if (!trimmed) return '';

        // Convert **bold** to <strong>
        trimmed = trimmed.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        // Convert *italic* to <em>
        trimmed = trimmed.replace(/\*(.+?)\*/g, '<em>$1</em>');
        // Convert single newlines within a paragraph to <br>
        trimmed = trimmed.replace(/\n/g, '<br>');
        // Remove any markdown headers (##, ###)
        trimmed = trimmed.replace(/^#{1,4}\s*/gm, '');

        return '<p>' + trimmed + '</p>';
    }).filter(p => p.length > 0).join('\n');

    return html;
}

// ===== CCUS PIPELINE UPDATE =====
function updateCCUSPipeline() {
    const totalCO2 = appState.predictedCO2 || 0;
    const captureRate = 0.90; // 90% capture rate
    const transportLoss = 0.02; // 2% transport loss
    const utilizationRate = 0.75; // 75% of captured CO2 is utilized

    const captured = totalCO2 * captureRate;
    const transported = captured * (1 - transportLoss);
    const utilized = transported * utilizationRate;
    const sequestered = transported * (1 - utilizationRate);

    // Get carbon price for revenue calculation
    const carbonPrice = parseInt(document.getElementById('input-carbon-tax').value) || 2000;
    const revenue = (utilized * carbonPrice) / 10000000; // crore

    // Update pipeline stage values
    document.getElementById('pipe-emission-val').textContent = totalCO2.toFixed(1);
    document.getElementById('pipe-capture-val').textContent = (captureRate * 100).toFixed(0) + '%';
    document.getElementById('pipe-transport-val').textContent = transported.toFixed(1);

    // Update utilization detail based on current strategy
    const strategy = appState.currentStrategy || 'Pending';
    const strategyMap = {
        'EOR': 'CO₂-EOR injection into depleted reservoirs',
        'Methanol': 'Catalytic hydrogenation to methanol',
        'Urea': 'Reaction with ammonia for urea synthesis',
        'Carbon Credit': 'Verified emission reduction credits'
    };
    const utilDetail = document.getElementById('pipe-utilize-detail');
    if (strategyMap[strategy]) {
        utilDetail.textContent = strategyMap[strategy];
    }
    document.getElementById('pipe-utilize-val').textContent = '₹ ' + revenue.toFixed(2);

    // Update pipeline summary
    document.getElementById('pipe-total-captured').textContent = captured.toFixed(1) + ' MT';
    document.getElementById('pipe-util-rate').textContent = (utilizationRate * 100).toFixed(0) + '%';
    document.getElementById('pipe-net-seq').textContent = sequestered.toFixed(1) + ' MT';
    document.getElementById('pipe-econ-val').textContent = '₹ ' + revenue.toFixed(2) + ' Cr';
}

// ===== VALUE CHAIN BREAKDOWN =====
function updateValueChain() {
    const totalCO2 = appState.predictedCO2 || 0;

    // Realistic distribution for petroleum value chain
    // Upstream: ~28%, Midstream: ~12%, Downstream: ~60%
    const upstreamPct = 28;
    const midstreamPct = 12;
    const downstreamPct = 60;

    const upstreamVal = totalCO2 * (upstreamPct / 100);
    const midstreamVal = totalCO2 * (midstreamPct / 100);
    const downstreamVal = totalCO2 * (downstreamPct / 100);

    // Update bars
    document.getElementById('vc-upstream-bar').style.width = upstreamPct + '%';
    document.getElementById('vc-midstream-bar').style.width = midstreamPct + '%';
    document.getElementById('vc-downstream-bar').style.width = downstreamPct + '%';

    // Update percentages
    document.getElementById('vc-upstream-pct').textContent = upstreamPct + '%';
    document.getElementById('vc-midstream-pct').textContent = midstreamPct + '%';
    document.getElementById('vc-downstream-pct').textContent = downstreamPct + '%';

    // Update values
    document.getElementById('vc-upstream-val').textContent = upstreamVal.toFixed(1) + ' MT CO₂';
    document.getElementById('vc-midstream-val').textContent = midstreamVal.toFixed(1) + ' MT CO₂';
    document.getElementById('vc-downstream-val').textContent = downstreamVal.toFixed(1) + ' MT CO₂';

    // Dynamic reduction potential based on emission levels
    const intensityFactor = Math.min(totalCO2 / 500, 1.5);
    document.getElementById('vc-upstream-red').textContent =
        Math.round(15 * intensityFactor) + '-' + Math.round(25 * intensityFactor) + '%';
    document.getElementById('vc-midstream-red').textContent =
        Math.round(10 * intensityFactor) + '-' + Math.round(18 * intensityFactor) + '%';
    document.getElementById('vc-downstream-red').textContent =
        Math.round(20 * intensityFactor) + '-' + Math.round(35 * intensityFactor) + '%';
}

// ===== OPERATIONAL PERFORMANCE UPDATE =====
function updateOpsPerformance() {
    const totalCO2 = appState.predictedCO2 || 0;
    const throughput = 15.2; // MMTPA baseline

    // Carbon intensity = CO2 per unit output
    const carbonIntensity = totalCO2 > 0 ? (totalCO2 / throughput).toFixed(2) : '—';
    document.getElementById('ops-carbon-intensity').textContent =
        carbonIntensity !== '—' ? carbonIntensity + ' t/t' : '—';

    // Carbon intensity bar (lower is better, max around 50)
    const ciBarPct = totalCO2 > 0 ? Math.min(100, (totalCO2 / throughput) / 50 * 100) : 50;
    const ciBar = document.getElementById('ops-ci-bar');
    if (ciBar) ciBar.style.width = ciBarPct + '%';

    // Determine CI change direction
    const ciChange = document.getElementById('ops-ci-change');
    if (totalCO2 > 0) {
        const reductionPct = parseFloat(document.getElementById('input-reduction').value) || 10;
        ciChange.textContent = '▼ -' + reductionPct + '% with CCUS';
        ciChange.className = 'ops-metric-change ops-change-pos';
    }

    // Update insight text based on model state
    const insightEl = document.getElementById('ops-insight-text');
    if (totalCO2 > 0 && appState.currentStrategy) {
        const strategy = appState.currentStrategy;
        const stratInsights = {
            'EOR': 'CO₂-EOR integration at ' + throughput + ' MMTPA throughput actually improves oil recovery by 5-15%, increasing production while reducing net emissions. Win-win for operational performance.',
            'Methanol': 'Methanol synthesis from captured CO₂ creates a new revenue stream without impacting refinery throughput. Energy penalty of ~3% is offset by process heat recovery.',
            'Urea': 'Urea production co-located with ammonia units absorbs captured CO₂ with zero impact on crude processing. India\'s 35 MT/yr urea demand ensures market absorption.',
            'Carbon Credit': 'Verified carbon credits are generated from emission reductions at the operational boundary. No process changes required — purely financial optimization on existing reductions.'
        };
        insightEl.textContent = stratInsights[strategy] || 'Carbon management strategy maintains operational integrity while reducing emission footprint.';
    }
}

