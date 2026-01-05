
import React, { useState, useMemo, useRef } from 'react';
import { NaiveBayesClassifier } from './utils/classifier';
import { TRAINING_DATA, KAGGLE_SAMPLES } from './data/sampleData';
import { PredictionResult, GeminiAnalysis } from './types';
import { analyzeEmailWithGemini } from './services/geminiService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Radar, RadarChart, PolarGrid, PolarAngleAxis
} from 'recharts';

type ActiveSlide = 'dashboard' | 'classify' | 'data' | 'technical';

const App: React.FC = () => {
  const [activeSlide, setActiveSlide] = useState<ActiveSlide>('dashboard');
  const [emailText, setEmailText] = useState('');
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [geminiResult, setGeminiResult] = useState<GeminiAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const classifier = useMemo(() => new NaiveBayesClassifier(TRAINING_DATA), []);

  const handleClassify = async (textOverride?: string) => {
    const textToAnalyze = textOverride || emailText;
    if (!textToAnalyze.trim()) return;
    
    setError(null);
    setIsAnalyzing(true);
    setPrediction(null);
    setGeminiResult(null);
    
    const localResult = classifier.predict(textToAnalyze);
    setPrediction(localResult);

    try {
      const gResult = await analyzeEmailWithGemini(textToAnalyze);
      setGeminiResult(gResult);
    } catch (err) {
      console.error("Gemini failed:", err);
      setError("AI Semantic check failed. Using Bayes only.");
    } finally {
      setIsAnalyzing(false);
      if (window.innerWidth < 768) {
        setTimeout(() => {
          document.getElementById('analysis-results')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setEmailText(content);
        setPrediction(null);
        setGeminiResult(null);
      };
      reader.readAsText(file);
    }
  };

  const importFromDataset = (text: string) => {
    setEmailText(text);
    setActiveSlide('classify');
    // We don't auto-run to allow user to edit, but they can click Analyze
    setPrediction(null);
    setGeminiResult(null);
  };

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: 'fa-house' },
    { id: 'classify', label: 'Analyzer', icon: 'fa-wand-magic-sparkles' },
    { id: 'data', label: 'Dataset', icon: 'fa-layer-group' },
    { id: 'technical', label: 'Logic', icon: 'fa-brain' },
  ];

  const radarData = [
    { subject: 'Urgency', A: geminiResult?.threatLevel === 'High' ? 100 : geminiResult?.threatLevel === 'Medium' ? 60 : 20 },
    { subject: 'Links', A: emailText.includes('http') ? 100 : 10 },
    { subject: 'Money', A: emailText.includes('$') || emailText.toLowerCase().includes('cash') ? 100 : 20 },
    { subject: 'Social Eng.', A: /urgent|now|immediately/i.test(emailText) ? 90 : 30 },
    { subject: 'Bayes Risk', A: prediction ? prediction.score * 100 : 0 },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Desktop Sidebar */}
      <aside className="w-full md:w-20 lg:w-72 md:h-screen sticky top-0 bg-white/70 backdrop-blur-2xl border-b md:border-b-0 md:border-r border-slate-200 flex flex-row md:flex-col items-center justify-between md:justify-start z-50 transition-all duration-300">
        <div className="p-4 md:p-8 flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-200">
            <i className="fas fa-shield-halved text-white text-xl"></i>
          </div>
          <div className="hidden lg:block">
            <h1 className="font-black text-xl tracking-tighter leading-none italic">SPAM<span className="text-indigo-600 font-medium">GUARD</span></h1>
            <p className="text-[9px] uppercase font-bold tracking-widest text-slate-400 mt-1">Intelligence Layer</p>
          </div>
        </div>

        <nav className="hidden md:flex flex-col flex-1 px-4 py-8 space-y-3 w-full">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSlide(item.id as ActiveSlide)}
              className={`w-full flex items-center justify-center lg:justify-start gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group
                ${activeSlide === item.id 
                  ? 'bg-white text-indigo-600 shadow-xl shadow-slate-200 border border-slate-100' 
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}
              `}
            >
              <i className={`fas ${item.icon} text-lg ${activeSlide === item.id ? 'scale-110' : ''} transition-transform`}></i>
              <span className="font-bold text-sm hidden lg:block tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="hidden lg:block p-6 mt-auto w-full">
          <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-[11px] font-black uppercase text-slate-500 tracking-widest">Core Status</span>
            </div>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">System is analyzing Kaggle datasets in real-time.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-auto md:h-screen overflow-y-auto p-4 sm:p-8 lg:p-12 pb-32 md:pb-12">
        
        {/* Mobile Navigation */}
        <nav className="fixed bottom-6 left-6 right-6 h-16 bg-white/80 backdrop-blur-xl border border-white/50 shadow-2xl rounded-3xl md:hidden flex justify-around items-center p-2 z-50">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSlide(item.id as ActiveSlide)}
              className={`flex flex-col items-center justify-center w-12 h-12 rounded-2xl transition-all
                ${activeSlide === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-400'}
              `}
            >
              <i className={`fas ${item.icon} text-lg`}></i>
            </button>
          ))}
        </nav>

        {/* Slide: Dashboard */}
        {activeSlide === 'dashboard' && (
          <div className="animate-slideUp max-w-5xl mx-auto space-y-8">
            <header>
              <h2 className="text-3xl sm:text-4xl lg:text-6xl font-black mb-3 tracking-tighter text-slate-900">Platform Analytics</h2>
              <p className="text-slate-500 text-base sm:text-lg font-medium">Monitoring the convergence of statistical Bayes and Neural Semantic logic.</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { label: 'Dataset', val: TRAINING_DATA.length, icon: 'fa-database', color: 'bg-blue-500' },
                { label: 'Engines', val: 'Active', icon: 'fa-bolt-lightning', color: 'bg-amber-500' },
                { label: 'Latency', val: '< 1s', icon: 'fa-gauge-high', color: 'bg-rose-500' }
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5 hover:shadow-xl hover:scale-[1.02] transition-all">
                  <div className={`w-14 h-14 ${stat.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
                    <i className={`fas ${stat.icon} text-xl`}></i>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-800">{stat.val}</h3>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
                <h4 className="font-bold text-lg mb-6 flex items-center gap-3">
                  <span className="w-1.5 h-6 bg-indigo-600 rounded-full"></span>
                  Operational Benchmarks
                </h4>
                <div className="space-y-5">
                  {[
                    { t: "Bayesian Word-Weight Mapping", d: "Feature extraction via tokenization" },
                    { t: "Semantic Deep Analysis", d: "LLM-based context evaluation" },
                    { t: "Real-time Heuristic Radar", d: "Visual threat vector analysis" }
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 flex-shrink-0">
                        <i className="fas fa-check text-xs"></i>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-700 leading-none mb-1">{item.t}</p>
                        <p className="text-xs text-slate-400">{item.d}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-indigo-600 p-8 rounded-[2.5rem] shadow-2xl shadow-indigo-200 text-white flex flex-col justify-between group overflow-hidden relative">
                 <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 <div>
                    <i className="fas fa-microscope text-3xl mb-4 text-indigo-200"></i>
                    <h4 className="font-black text-2xl mb-2">Heuristic Testing</h4>
                    <p className="text-indigo-100 text-sm leading-relaxed mb-8">Ready to stress-test our dual-engine classifier? Deploy the neural audit layer now.</p>
                 </div>
                 <button 
                  onClick={() => setActiveSlide('classify')}
                  className="bg-white text-indigo-600 font-black px-8 py-4 rounded-2xl transition-all shadow-xl hover:translate-y-[-4px] active:translate-y-0"
                 >
                    LAUNCH ANALYZER
                 </button>
              </div>
            </div>
          </div>
        )}

        {/* Slide: Classifier */}
        {activeSlide === 'classify' && (
          <div className="animate-slideUp max-w-6xl mx-auto space-y-8">
            <section className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 p-6 sm:p-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                <i className="fas fa-shield-halved text-[150px]"></i>
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <h2 className="text-2xl font-black flex items-center gap-3 text-slate-900">
                  <i className="fas fa-wand-magic-sparkles text-indigo-600"></i>
                  Analyzer Lab
                </h2>
                <div className="flex flex-wrap gap-2">
                   <button 
                    onClick={() => setEmailText(KAGGLE_SAMPLES[Math.floor(Math.random() * KAGGLE_SAMPLES.length)])}
                    className="text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-600 px-5 py-2.5 rounded-2xl hover:bg-slate-200 transition-all flex items-center gap-2"
                   >
                     <i className="fas fa-random"></i> Load Kaggle
                   </button>
                   <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[10px] font-black uppercase tracking-widest bg-indigo-50 text-indigo-600 px-5 py-2.5 rounded-2xl hover:bg-indigo-100 transition-all flex items-center gap-2 border border-indigo-100"
                   >
                     <i className="fas fa-file-import"></i> Import File
                   </button>
                   <button 
                    onClick={() => setActiveSlide('data')}
                    className="text-[10px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 px-5 py-2.5 rounded-2xl hover:bg-emerald-100 transition-all flex items-center gap-2 border border-emerald-100"
                   >
                     <i className="fas fa-magnifying-glass-chart"></i> From Dataset
                   </button>
                   <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept=".txt,.csv" 
                    onChange={handleFileImport}
                   />
                </div>
              </div>

              <textarea
                className="w-full h-48 p-6 bg-slate-50 border-2 border-slate-100 rounded-[2rem] focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 focus:bg-white transition-all outline-none resize-none text-slate-800 text-lg leading-relaxed placeholder:text-slate-300 font-medium"
                placeholder="Paste content or import a file to audit..."
                value={emailText}
                onChange={(e) => setEmailText(e.target.value)}
              />

              <div className="mt-6 flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => handleClassify()}
                  disabled={isAnalyzing || !emailText.trim()}
                  className={`flex-[3] py-4 rounded-2xl font-black text-white transition-all transform hover:scale-[1.01] active:scale-[0.98] flex items-center justify-center text-xl shadow-2xl
                    ${isAnalyzing ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'}
                  `}
                >
                  {isAnalyzing ? <><i className="fas fa-circle-notch fa-spin mr-3"></i> AUDITING DATA</> : <><i className="fas fa-crosshairs mr-3"></i> START AUDIT</>}
                </button>
                <button
                  onClick={() => { setEmailText(''); setPrediction(null); setGeminiResult(null); }}
                  className="flex-1 py-4 rounded-2xl font-bold text-slate-400 bg-slate-100 hover:bg-slate-200 transition-all"
                >
                  RESET
                </button>
              </div>
            </section>

            {prediction && (
              <div id="analysis-results" className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-slideUp">
                {/* Result Hero Card */}
                <div className="lg:col-span-5 space-y-8">
                   <div className={`p-10 rounded-[2.5rem] border-4 flex flex-col items-center text-center relative overflow-hidden shadow-2xl transition-all
                    ${prediction.label === 'spam' ? 'bg-white border-rose-500 shadow-rose-100' : 'bg-white border-indigo-500 shadow-indigo-100'}
                   `}>
                      <div className={`absolute top-4 right-6 p-2 font-black text-[11px] uppercase tracking-[0.2em]
                        ${prediction.label === 'spam' ? 'text-rose-600' : 'text-indigo-600'}
                      `}>
                         {prediction.label} Detected
                      </div>
                      <div className={`w-28 h-28 rounded-3xl flex items-center justify-center mb-6 shadow-xl transform transition-transform hover:rotate-6
                        ${prediction.label === 'spam' ? 'bg-rose-600 text-white' : 'bg-indigo-600 text-white'}
                      `}>
                        <i className={`fas ${prediction.label === 'spam' ? 'fa-triangle-exclamation' : 'fa-shield-check'} text-5xl`}></i>
                      </div>
                      <h3 className="text-5xl font-black tracking-tighter mb-2 text-slate-900">{prediction.label.toUpperCase()}</h3>
                      <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Statistical Accuracy: {Math.round(prediction.label === 'spam' ? prediction.score * 100 : (1-prediction.score)*100)}%</p>
                      
                      <div className="mt-8 w-full h-52">
                         <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                               <PolarGrid stroke="#e2e8f0" />
                               <PolarAngleAxis dataKey="subject" tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                               <Radar name="Threat" dataKey="A" stroke={prediction.label === 'spam' ? '#e11d48' : '#4f46e5'} fill={prediction.label === 'spam' ? '#e11d48' : '#4f46e5'} fillOpacity={0.15} strokeWidth={2} />
                            </RadarChart>
                         </ResponsiveContainer>
                      </div>
                   </div>

                   {geminiResult && (
                     <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl relative overflow-hidden group">
                       <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                       <h4 className="text-[11px] font-black uppercase text-indigo-600 tracking-widest mb-4 flex items-center gap-2">
                         <i className="fas fa-brain"></i> Semantic Reasoning
                       </h4>
                       <p className="text-slate-600 text-sm font-medium leading-relaxed mb-6 italic">"{geminiResult.reasoning}"</p>
                       <div className="flex flex-wrap gap-2">
                          {geminiResult.keyIndicators.map((tag, i) => (
                            <span key={i} className="text-[9px] font-bold bg-slate-50 text-slate-500 px-3 py-1.5 rounded-xl border border-slate-100 uppercase tracking-tighter">
                              {tag}
                            </span>
                          ))}
                       </div>
                     </div>
                   )}
                </div>

                {/* Data Insights Column */}
                <div className="lg:col-span-7 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl">
                  <h4 className="font-bold text-slate-900 mb-8 flex items-center justify-between">
                    <span>Feature Weight Mapping</span>
                    <span className="text-[10px] uppercase font-black text-slate-400">Word Sensitivity</span>
                  </h4>
                  <div className="h-[500px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={prediction.wordProbs.map(w => ({ name: w.word.toUpperCase(), spam: w.spamProb * 100, notSpam: w.notSpamProb * 100 }))} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={90} tick={{fill: '#64748b', fontSize: 10, fontWeight: 800}} axisLine={false} tickLine={false} />
                        <Tooltip 
                            contentStyle={{backgroundColor: '#fff', border: 'none', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', color: '#1e293b'}}
                            cursor={{fill: '#f8fafc'}}
                        />
                        <Bar dataKey="spam" name="Spam Score" fill="#e11d48" radius={[0, 6, 6, 0]} barSize={10} />
                        <Bar dataKey="notSpam" name="Legit Score" fill="#4f46e5" radius={[0, 6, 6, 0]} barSize={10} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Slide: Data Hub */}
        {activeSlide === 'data' && (
          <div className="animate-slideUp max-w-5xl mx-auto space-y-8 pb-12">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
              <div>
                <h2 className="text-3xl sm:text-5xl font-black mb-2 tracking-tighter text-slate-900 uppercase italic">Repository</h2>
                <p className="text-slate-500 font-medium">Browsing the neural weights of the training corpora.</p>
              </div>
              <div className="bg-white px-5 py-2.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                <span className="text-indigo-600 font-black text-xs uppercase tracking-tighter">{TRAINING_DATA.length + KAGGLE_SAMPLES.length} Data Points</span>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <div className="space-y-4">
                  <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-3 ml-2">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full"></div> Seed Data (Supervised)
                  </h4>
                  <div className="max-h-[500px] overflow-y-auto space-y-3 pr-4 custom-scroll">
                    {TRAINING_DATA.map((item, i) => (
                      <div key={i} className="bg-white p-5 rounded-3xl border border-slate-100 hover:border-indigo-200 transition-all shadow-sm hover:shadow-md group flex flex-col">
                        <p className="text-sm text-slate-600 font-medium italic leading-relaxed mb-3">"{item.text}"</p>
                        <div className="flex justify-between items-center">
                          <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full
                            ${item.label === 'spam' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}
                          `}>
                            {item.label}
                          </span>
                          <button 
                            onClick={() => importFromDataset(item.text)}
                            className="text-[10px] font-black uppercase text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1"
                          >
                            <i className="fas fa-arrow-right-from-bracket"></i> Import to Lab
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
               </div>
               <div className="space-y-4">
                  <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-3 ml-2">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full"></div> Kaggle SMS Samples
                  </h4>
                  <div className="max-h-[500px] overflow-y-auto space-y-3 pr-4 custom-scroll">
                    {KAGGLE_SAMPLES.map((text, i) => (
                      <div key={i} className="bg-white p-5 rounded-3xl border border-slate-100 hover:border-indigo-400/30 transition-all group shadow-sm flex flex-col">
                        <div className="flex justify-between items-center mb-3">
                           <span className="text-[10px] text-slate-400 font-black tracking-widest">SAMPLE V{i+1}</span>
                           <button 
                            onClick={() => importFromDataset(text)}
                            className="text-[10px] font-black uppercase text-indigo-500 hover:text-indigo-700 transition-all opacity-0 group-hover:opacity-100"
                           >
                             Use Sample <i className="fas fa-arrow-right ml-1"></i>
                           </button>
                        </div>
                        <p className="text-sm text-slate-600 font-semibold leading-relaxed line-clamp-2">{text}</p>
                      </div>
                    ))}
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* Slide: Logic/Technical */}
        {activeSlide === 'technical' && (
          <div className="animate-slideUp max-w-4xl mx-auto space-y-12 pb-20">
            <header>
              <h2 className="text-4xl sm:text-6xl font-black mb-4 tracking-tighter text-slate-900">Architecture</h2>
              <p className="text-slate-500 text-lg font-medium leading-relaxed">SpamGuard is a hybrid classification system designed for high-throughput messaging audit.</p>
            </header>

            <div className="space-y-12">
               <section className="bg-white p-8 sm:p-12 rounded-[3rem] border border-slate-100 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-[100px] -mr-32 -mt-32 opacity-50"></div>
                  <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-4">
                      <div className="w-3 h-8 bg-indigo-600 rounded-full"></div>
                      1. Multinomial Naive Bayes
                  </h3>
                  <div className="space-y-6">
                    <p className="text-slate-600 leading-relaxed font-medium">
                      The core engine operates on the assumption of feature independence. By calculating the posterior probability of a text stream belonging to the <span className="text-rose-500 font-black">spam</span> category versus <span className="text-indigo-600 font-black">legitimate</span>, we achieve extremely low latency.
                    </p>
                    <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 font-mono text-center shadow-inner">
                       <p className="text-indigo-600 text-sm md:text-lg font-bold">P(Class | Text) ∝ P(Class) × ∏ P(Token | Class)</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
                       <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                          <h4 className="text-[10px] font-black uppercase text-indigo-600 mb-2 tracking-widest">Laplace Smoothing</h4>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed">Ensures that zero-frequency tokens do not nullify the entire probability product by adding a constant (α=1).</p>
                       </div>
                       <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                          <h4 className="text-[10px] font-black uppercase text-indigo-600 mb-2 tracking-widest">Log-Likelihood</h4>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed">Converts fractional products into sums to prevent floating-point underflow on long text messages.</p>
                       </div>
                    </div>
                  </div>
               </section>

               <section className="bg-indigo-900 p-8 sm:p-12 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                  <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-400 rounded-full blur-[100px] -mr-32 -mb-32 opacity-20"></div>
                  <h3 className="text-2xl font-black mb-6 flex items-center gap-4">
                      <div className="w-3 h-8 bg-white/20 rounded-full"></div>
                      2. Neural Semantic Filter
                  </h3>
                  <p className="text-indigo-100 font-medium leading-relaxed mb-8">
                    Modern phishing ignores statistical word patterns by using "clean" vocabulary. Gemini 3 Flash acts as the second-pass audit layer to evaluate **social engineering intent** and context-specific threat levels.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                     {[
                       { i: 'fa-eye', t: 'Context Detection' },
                       { i: 'fa-user-ninja', t: 'Phishing Patterning' },
                       { i: 'fa-chart-pie', t: 'Risk Vectoring' }
                     ].map((item, idx) => (
                       <div key={idx} className="bg-white/10 p-5 rounded-2xl border border-white/10 backdrop-blur-sm text-center">
                          <i className={`fas ${item.i} text-xl mb-3 text-indigo-200`}></i>
                          <p className="text-[10px] font-black uppercase tracking-widest">{item.t}</p>
                       </div>
                     ))}
                  </div>
               </section>
            </div>
          </div>
        )}

      </main>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-slideUp {
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .custom-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: #f1f5f9;
          border-radius: 10px;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        @supports (padding: env(safe-area-inset-bottom)) {
          nav.fixed.bottom-6 {
            bottom: calc(env(safe-area-inset-bottom) + 1.5rem);
          }
        }
      `}</style>
    </div>
  );
};

export default App;
