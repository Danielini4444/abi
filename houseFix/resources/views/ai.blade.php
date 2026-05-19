<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gemini · houseFix</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <style>
        @keyframes fadeIn { from { opacity:0; transform: translateY(8px);} to { opacity:1; transform: translateY(0);} }
        .animate-in { animation: fadeIn .25s ease-out; }
        .chip { transition: all .15s ease; }
        .chip:hover { transform: translateY(-1px); }
    </style>
</head>
<body class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">

    <!-- Top bar -->
    <header class="bg-white/70 backdrop-blur border-b border-slate-200 sticky top-0 z-10">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <a href="{{ url('/') }}"
               class="inline-flex items-center gap-2 text-slate-700 hover:text-indigo-700 font-medium transition">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
                </svg>
                Volver al inicio
            </a>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100">
                <span class="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                API pública
            </span>
        </div>
    </header>

    <main class="max-w-4xl mx-auto px-4 sm:px-6 py-10">

        <!-- Hero -->
        <div class="text-center mb-10">
            <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg mb-4">
                <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
            </div>
            <h1 class="text-4xl font-bold text-slate-900 tracking-tight">Asistente IA</h1>
            <p class="text-slate-600 mt-2">Pregúntale a Gemini cualquier cosa sobre reparaciones, refacciones o el negocio.</p>
        </div>

        <!-- Prompt card -->
        <section class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
            <label for="prompt" class="flex items-center justify-between mb-3">
                <span class="text-sm font-semibold text-slate-700">Tu pregunta</span>
                <span id="counter" class="text-xs text-slate-400 font-mono">0 / 4000</span>
            </label>

            <textarea
                id="prompt"
                rows="4"
                maxlength="4000"
                placeholder="Ej: ¿Cuánto cuesta cambiar la pantalla de un iPhone 11?"
                class="w-full resize-none border border-slate-300 rounded-xl p-4 text-slate-800 placeholder-slate-400
                       focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"></textarea>

            <!-- Example chips -->
            <div class="mt-4 flex flex-wrap gap-2">
                <span class="text-xs text-slate-500 self-center mr-1">Prueba:</span>
                <button type="button" data-example="¿Cómo se diagnostica una pantalla rota de iPhone?"
                        class="chip px-3 py-1 rounded-full bg-slate-100 hover:bg-indigo-100 text-slate-700 text-xs border border-slate-200">
                    Diagnóstico pantalla
                </button>
                <button type="button" data-example="Lista 5 herramientas básicas para un taller de reparación de celulares."
                        class="chip px-3 py-1 rounded-full bg-slate-100 hover:bg-indigo-100 text-slate-700 text-xs border border-slate-200">
                    Herramientas básicas
                </button>
                <button type="button" data-example="Dame un mensaje breve para avisar al cliente que su equipo está listo."
                        class="chip px-3 py-1 rounded-full bg-slate-100 hover:bg-indigo-100 text-slate-700 text-xs border border-slate-200">
                    Aviso al cliente
                </button>
            </div>

            <div class="mt-6 flex items-center justify-between">
                <span class="text-xs text-slate-500">
                    <kbd class="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono">Ctrl</kbd>
                    +
                    <kbd class="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono">Enter</kbd>
                    para enviar
                </span>
                <button
                    id="askBtn"
                    class="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700
                           text-white font-medium px-6 py-2.5 rounded-xl shadow-md hover:shadow-lg transition
                           disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-md">
                    <svg id="askIcon" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                    </svg>
                    <svg id="askSpinner" class="hidden w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"></path>
                    </svg>
                    <span id="askLabel">Preguntar</span>
                </button>
            </div>
        </section>

        <!-- Response -->
        <section id="resultCard" class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 mt-6 hidden">
            <div class="flex items-start justify-between mb-4">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                        </svg>
                    </div>
                    <div>
                        <p class="text-sm font-semibold text-slate-800">Respuesta</p>
                        <p id="modelTag" class="text-[11px] text-slate-400 font-mono"></p>
                    </div>
                </div>
                <button id="copyBtn"
                        class="text-xs text-slate-500 hover:text-indigo-700 font-medium inline-flex items-center gap-1 transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                    </svg>
                    <span id="copyLabel">Copiar</span>
                </button>
            </div>
            <div id="answer" class="whitespace-pre-wrap text-slate-800 leading-relaxed"></div>
        </section>

        <!-- Error -->
        <section id="errorCard" class="bg-red-50 border border-red-200 rounded-2xl p-5 mt-6 hidden">
            <div class="flex gap-3">
                <svg class="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
                <div>
                    <p class="text-red-800 font-semibold text-sm">Algo salió mal</p>
                    <p id="errorText" class="text-red-700 text-sm mt-1"></p>
                </div>
            </div>
        </section>

        <!-- Footer -->
        <p class="text-center text-xs text-slate-400 mt-10">
            Endpoint: <code class="font-mono">POST /api/public/ai/ask</code>
        </p>
    </main>

    <script>
        const $ = (id) => document.getElementById(id);
        const btn = $('askBtn'), promptEl = $('prompt'), counter = $('counter');
        const askIcon = $('askIcon'), askSpinner = $('askSpinner'), askLabel = $('askLabel');
        const resultCard = $('resultCard'), errorCard = $('errorCard');
        const answerEl = $('answer'), modelTag = $('modelTag'), errorText = $('errorText');
        const copyBtn = $('copyBtn'), copyLabel = $('copyLabel');

        const updateCounter = () => { counter.textContent = `${promptEl.value.length} / 4000`; };
        promptEl.addEventListener('input', updateCounter);

        document.querySelectorAll('[data-example]').forEach(el => {
            el.addEventListener('click', () => {
                promptEl.value = el.dataset.example;
                updateCounter();
                promptEl.focus();
            });
        });

        promptEl.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); ask(); }
        });
        btn.addEventListener('click', ask);

        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(answerEl.textContent);
                copyLabel.textContent = '¡Copiado!';
                setTimeout(() => { copyLabel.textContent = 'Copiar'; }, 1500);
            } catch {}
        });

        async function ask() {
            const prompt = promptEl.value.trim();
            if (!prompt) { promptEl.focus(); return; }

            resultCard.classList.add('hidden');
            errorCard.classList.add('hidden');
            btn.disabled = true;
            askIcon.classList.add('hidden');
            askSpinner.classList.remove('hidden');
            askLabel.textContent = 'Pensando…';

            try {
                const res = await fetch('/api/public/ai/ask', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({ prompt }),
                });
                const data = await res.json();

                if (!res.ok) {
                    errorText.textContent = data.error || data.message || `HTTP ${res.status}`;
                    if (data.detail) errorText.textContent += ' — ' + data.detail;
                    errorCard.classList.remove('hidden');
                    errorCard.classList.add('animate-in');
                    return;
                }

                modelTag.textContent = data.model || '';
                answerEl.textContent = data.answer || '(sin respuesta)';
                resultCard.classList.remove('hidden');
                resultCard.classList.add('animate-in');
                resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } catch (e) {
                errorText.textContent = 'Fallo de red: ' + e.message;
                errorCard.classList.remove('hidden');
            } finally {
                btn.disabled = false;
                askIcon.classList.remove('hidden');
                askSpinner.classList.add('hidden');
                askLabel.textContent = 'Preguntar';
            }
        }
    </script>
</body>
</html>
