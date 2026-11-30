import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Mic, MicOff, Volume2, VolumeX, X, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function VoiceAssistant() {
  const { lang, speechLang, t, speak, stopSpeaking } = useApp();
  const [status, setStatus] = useState('idle'); // idle | listening | processing | speaking
  const [transcript, setTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [conversation, setConversation] = useState([{ role: 'assistant', text: t('voiceGreeting') }]);
  const [isMuted, setIsMuted] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    setConversation([{ role: 'assistant', text: t('voiceGreeting') }]);
  }, [lang, t]);

  const statusLabels = {
    idle: t('voiceIdle'),
    listening: t('voiceListening'),
    processing: t('voiceProcessing'),
    speaking: t('voiceSpeaking'),
  };
  const statusColors = { idle: '#1a56db', listening: '#e02424', processing: '#d97706', speaking: '#0e9f6e' };

  const buildDynamicResponse = async (text) => {
    const q = text.toLowerCase();
    const locale = speechLang;

    const msg = {
      en: {
        noTasks: 'You have no care tasks scheduled for today yet.',
        tasksSummary: (total, comp, pend) => `You have ${total} task(s) today (${comp} completed).${pend ? ` Pending: ${pend}.` : ' All tasks are completed!'}`,
        noBP: 'No blood pressure readings have been recorded yet.',
        bpReading: (p, s, u, d) => `Your latest blood pressure reading is ${p}/${s} ${u}, recorded on ${d}.`,
        noGlu: 'No blood glucose readings have been recorded yet.',
        gluReading: (p, u, d) => `Your latest blood glucose reading is ${p} ${u}, recorded on ${d}.`,
        noMeds: 'No active medications are currently listed in your records.',
        medsSummary: (count, list) => `You have ${count} active medication(s): ${list}.`,
        noAppts: 'You have no upcoming appointments scheduled.',
        nextAppt: (title, doc, date, time, loc) => `Your next appointment is ${title}${doc ? ` with ${doc}` : ''} on ${date}${time ? ` at ${time}` : ''}${loc ? ` (${loc})` : ''}.`,
        noInv: 'You have no upcoming investigations scheduled.',
        nextInv: (title, date, prep) => `Your next investigation is ${title}${date ? ` on ${date}` : ''}${prep ? `. Preparation: ${prep}` : ''}.`,
        noCP: 'Your care plan is currently empty. Upload or add instructions in My Care Plan.',
        cpSummary: (count, sum) => `From your care plan (${count} item(s)): ${sum}`,
        hello: 'Hello! I can read your saved tasks, medications, appointments, blood pressure or glucose readings, investigations, and care plan instructions. What would you like to check?',
        fallback: "I didn't match a specific category. Try asking about your tasks, medications, appointments, blood pressure, blood glucose, investigations, or care plan.",
        err: 'Sorry, I could not reach your care records right now.',
      },
      hi: {
        noTasks: 'आज के लिए अभी कोई देखभाल कार्य निर्धारित नहीं है।',
        tasksSummary: (total, comp, pend) => `आज आपके ${total} कार्य हैं (${comp} पूर्ण)।${pend ? ` बाकी कार्य: ${pend}।` : ' सभी कार्य पूरे हो चुके हैं!'}`,
        noBP: 'अभी तक कोई ब्लड प्रेशर रीडिंग दर्ज नहीं की गई है।',
        bpReading: (p, s, u, d) => `आपकी नवीनतम ब्लड प्रेशर रीडिंग ${p}/${s} ${u} है, जो ${d} को दर्ज की गई थी।`,
        noGlu: 'अभी तक कोई ब्लड शुगर रीडिंग दर्ज नहीं की गई है।',
        gluReading: (p, u, d) => `आपकी नवीनतम ब्लड शुगर रीडिंग ${p} ${u} है, जो ${d} को दर्ज की गई थी।`,
        noMeds: 'आपके रिकॉर्ड में अभी कोई सक्रिय दवाई दर्ज नहीं है।',
        medsSummary: (count, list) => `आपकी ${count} सक्रिय दवाई(याँ) चल रही हैं: ${list}।`,
        noAppts: 'आपका कोई आगामी अपॉइंटमेंट निर्धारित नहीं है।',
        nextAppt: (title, doc, date, time, loc) => `आपका अगला अपॉइंटमेंट ${title}${doc ? ` (${doc})` : ''} ${date} को${time ? ` ${time} बजे` : ''}${loc ? ` (${loc})` : ''} है।`,
        noInv: 'आपकी कोई आगामी जांच निर्धारित नहीं है।',
        nextInv: (title, date, prep) => `आपकी अगली जांच ${title}${date ? ` ${date} को` : ''} है${prep ? `। तैयारी: ${prep}` : ''}।`,
        noCP: 'आपकी देखभाल योजना अभी खाली है। कृपया दस्तावेज़ अपलोड करें या निर्देश जोड़ें।',
        cpSummary: (count, sum) => `आपकी देखभाल योजना से (${count} निर्देश): ${sum}`,
        hello: 'नमस्ते! मैं आपके सहेजे गए कार्य, दवाइयाँ, अपॉइंटमेंट, ब्लड प्रेशर या शुगर रीडिंग, जांच और देखभाल योजना पढ़ सकता हूँ। आप क्या जानना चाहते हैं?',
        fallback: 'मैं इसे समझ नहीं पाया। कृपया अपने कार्य, दवाइयाँ, अपॉइंटमेंट, ब्लड प्रेशर, ब्लड शुगर, जांच या देखभाल योजना के बारे में पूछें।',
        err: 'क्षमा करें, अभी आपके रिकॉर्ड से संपर्क नहीं हो सका।',
      },
      te: {
        noTasks: 'ఈరోజు కోసం ఇంకా సంరక్షణ పనులు ఏవీ షెడ్యూల్ చేయబడలేదు.',
        tasksSummary: (total, comp, pend) => `ఈరోజు మీకు ${total} పని(లు) ఉన్నాయి (${comp} పూర్తయ్యాయి).${pend ? ` పెండింగ్‌లో ఉన్నవి: ${pend}.` : ' అన్ని పనులు పూర్తయ్యాయి!'}`,
        noBP: 'ఇంకా రక్తపోటు (BP) రీడింగ్‌లు ఏవీ నమోదు చేయబడలేదు.',
        bpReading: (p, s, u, d) => `మీ తాజా రక్తపోటు రీడింగ్ ${p}/${s} ${u}, ${d} నాడు నమోదైంది.`,
        noGlu: 'ఇంకా రక్త చక్కెర (Glucose) రీడింగ్‌లు ఏవీ నమోదు చేయబడలేదు.',
        gluReading: (p, u, d) => `మీ తాజా రక్త చక్కెర రీడింగ్ ${p} ${u}, ${d} నాడు నమోదైంది.`,
        noMeds: 'మీ రికార్డులలో ప్రస్తుతం క్రియాశీల మందులు ఏవీ లేవు.',
        medsSummary: (count, list) => `మీకు ${count} క్రియాశీల మందు(లు) ఉన్నాయి: ${list}.`,
        noAppts: 'మీకు రాబోయే అపాయింట్‌మెంట్లు ఏవీ లేవు.',
        nextAppt: (title, doc, date, time, loc) => `మీ తదుపరి అపాయింట్‌మెంట్ ${title}${doc ? ` (${doc})` : ''} ${date} న${time ? ` ${time} గంటలకు` : ''}${loc ? ` (${loc})` : ''} ఉంది.`,
        noInv: 'మీకు రాబోయే పరీక్షలు ఏవీ షెడ్యూల్ చేయబడలేదు.',
        nextInv: (title, date, prep) => `మీ తదుపరి పరీక్ష ${title}${date ? ` ${date} న` : ''} ఉంది${prep ? `. తయారీ: ${prep}` : ''}.`,
        noCP: 'మీ సంరక్షణ ప్రణాళిక ప్రస్తుతం ఖాళీగా ఉంది.',
        cpSummary: (count, sum) => `మీ సంరక్షణ ప్రణాళిక నుండి (${count} అంశాలు): ${sum}`,
        hello: 'నమస్కారం! నేను మీ సేవ్ చేసిన పనులు, మందులు, అపాయింట్‌మెంట్లు, రక్తపోటు లేదా షుగర్ రీడింగ్‌లు, పరీక్షలు మరియు సంరక్షణ ప్రణాళికను చదవగలను. మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?',
        fallback: 'నేను సరిగ్గా అర్థం చేసుకోలేదు. దయచేసి మీ పనులు, మందులు, అపాయింట్‌మెంట్లు, రక్తపోటు, రక్త చక్కెర, పరీక్షలు లేదా సంరక్షణ ప్రణాళిక గురించి అడగండి.',
        err: 'క్షమించండి, ప్రస్తుతం మీ రికార్డులను పొందలేకపోయాము.',
      },
    }[lang] || {};

    try {
      if (/task|todo|कार्य|काम|పని|పనులు/i.test(q)) {
        const today = new Date().toISOString().split('T')[0];
        const r = await axios.get(`/api/tasks?date=${today}`);
        const tasks = r.data.tasks || [];
        if (tasks.length === 0) return msg.noTasks;
        const pending = tasks.filter(tk => tk.status === 'pending').map(tk => `${tk.title}${tk.scheduled_time ? ` (${tk.scheduled_time})` : ''}`).join(', ');
        const completed = tasks.filter(tk => tk.status === 'completed').length;
        return msg.tasksSummary(tasks.length, completed, pending);
      }
      if (/blood pressure|bp|ब्लड प्रेशर|रक्तचाप|बीपी|రక్తపోటు|బీపీ/i.test(q)) {
        const r = await axios.get('/api/monitoring?type=blood_pressure');
        const recs = r.data.records || [];
        if (recs.length === 0) return msg.noBP;
        const latest = recs[recs.length - 1];
        return msg.bpReading(latest.value_primary, latest.value_secondary, latest.unit || 'mmHg', new Date(latest.recorded_at).toLocaleString(locale));
      }
      if (/blood glucose|sugar|glucose|शुगर|ग्लूकोज|मधुमेह|చక్కెర|గ్లూకోజ్|షుగర్/i.test(q)) {
        const r = await axios.get('/api/monitoring?type=blood_glucose');
        const recs = r.data.records || [];
        if (recs.length === 0) return msg.noGlu;
        const latest = recs[recs.length - 1];
        return msg.gluReading(latest.value_primary, latest.unit || 'mg/dL', new Date(latest.recorded_at).toLocaleString(locale));
      }
      if (/medication|medicine|tablet|pill|दवा|दवाई|दवाइयाँ|गोली|మందు|మందులు|టాబ్లెట్/i.test(q)) {
        const r = await axios.get('/api/medications?status=active');
        const meds = r.data.medications || [];
        if (meds.length === 0) return msg.noMeds;
        const list = meds.map(m => `${m.name}${m.dosage ? ` ${m.dosage}` : ''}${m.frequency ? ` (${m.frequency})` : ''}`).join(', ');
        return msg.medsSummary(meds.length, list);
      }
      if (/appointment|doctor|visit|follow|अपॉइंटमेंट|डॉक्टर|फॉलो|అపాయింట్|డాక్టర్|ఫాలో/i.test(q)) {
        const r = await axios.get('/api/appointments?status=upcoming');
        const appts = r.data.appointments || [];
        if (appts.length === 0) return msg.noAppts;
        const next = appts[0];
        return msg.nextAppt(next.title, next.doctor, next.appointment_date, next.appointment_time, next.location);
      }
      if (/investigation|test|lab|जांच|टेस्ट|लैब|పరీక్ష|పరీక్షలు|ల్యాబ్/i.test(q)) {
        const r = await axios.get('/api/investigations?status=upcoming');
        const invs = r.data.investigations || [];
        if (invs.length === 0) return msg.noInv;
        const next = invs[0];
        return msg.nextInv(next.title, next.scheduled_date, next.preparation_instructions);
      }
      if (/care plan|discharge|instruction|diet|wound|dressing|देखभाल|योजना|निर्देश|आहार|సంరక్షణ|ప్రణాళిక|సూచనలు|ఆహారం/i.test(q)) {
        const r = await axios.get('/api/care-plan');
        const items = r.data.items || [];
        if (items.length === 0) return msg.noCP;
        const summary = items.slice(0, 4).map(i => i.patient_friendly || i.instruction).join(' ');
        return msg.cpSummary(items.length, summary);
      }
      if (/hello|hi|help|नमस्ते|मदद|హలో|నమస్కారం|సహాయం/i.test(q)) {
        return msg.hello;
      }
      return msg.fallback;
    } catch {
      return msg.err;
    }
  };

  const processCommand = async (text) => {
    if (!text.trim()) return;
    setStatus('processing');
    setConversation(prev => [...prev, { role: 'user', text }]);

    const response = await buildDynamicResponse(text);
    setConversation(prev => [...prev, { role: 'assistant', text: response }]);

    if (!isMuted) {
      speak(response, {
        onStart: () => setStatus('speaking'),
        onEnd: () => setStatus('idle'),
        onError: () => setStatus('idle'),
      });
    } else {
      setStatus('idle');
    }
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(t('voiceNoBrowserSupport'));
      return;
    }

    if (status === 'listening') {
      recognitionRef.current?.stop();
      setStatus('idle');
      return;
    }

    stopSpeaking();
    const recognition = new SpeechRecognition();
    recognition.lang = speechLang;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => { setStatus('listening'); setTranscript(''); };
    recognition.onresult = (e) => {
      const tr = Array.from(e.results).map(r => r[0].transcript).join('');
      setTranscript(tr);
      if (e.results[e.results.length - 1].isFinal) {
        recognition.stop();
        processCommand(tr);
      }
    };
    recognition.onerror = () => setStatus('idle');
    recognition.onend = () => { if (status === 'listening') setStatus('idle'); };
    recognition.start();
  };

  const handleStopSpeaking = () => { stopSpeaking(); setStatus('idle'); };

  const typeQuestion = (q) => { setTranscript(q); processCommand(q); };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const q = textInput.trim();
    setTextInput('');
    processCommand(q);
  };

  const quickQuestions = [
    t('voiceQ1'),
    t('voiceQ2'),
    t('voiceQ3'),
    t('voiceQ4'),
    t('voiceQ5'),
    t('voiceQ6'),
  ];

  return (
    <div>
      <div className="page-header">
        <h1>{t('voiceTitle')}</h1>
        <p>{t('voiceSubtitle')} ({speechLang})</p>
      </div>

      <div className="grid-2" style={{ gap: 20 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 32, gap: 20 }}>
          <div style={{ fontSize: 13, color: statusColors[status], fontWeight: 600, letterSpacing: '0.03em' }}>
            {statusLabels[status]}
          </div>

          <button
            onClick={startListening}
            style={{
              width: 96, height: 96, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: statusColors[status], display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 0 ${status === 'listening' ? '12px' : '0px'} rgba(224,36,36,0.2)`,
              transition: 'all 0.3s',
              animation: status === 'listening' ? 'pulse 1.5s infinite' : 'none'
            }}
          >
            {status === 'listening' ? <MicOff size={40} color="#fff" /> : <Mic size={40} color="#fff" />}
          </button>

          {transcript && (
            <div style={{ padding: '10px 16px', background: 'var(--bg)', borderRadius: 10, fontSize: 14, color: 'var(--text-muted)', textAlign: 'center', maxWidth: 300, fontStyle: 'italic' }}>
              "{transcript}"
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            {status === 'speaking' && (
              <button className="btn btn-secondary btn-sm" onClick={handleStopSpeaking}><VolumeX size={14} /> {t('voiceStop')}</button>
            )}
            <button className="btn btn-secondary btn-sm" onClick={() => setIsMuted(!isMuted)}>
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              {isMuted ? t('voiceUnmute') : t('voiceMute')}
            </button>
          </div>

          <div style={{ width: '100%' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>{t('voiceQuickTitle')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {quickQuestions.map(q => (
                <button key={q} className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start', textAlign: 'left' }} onClick={() => typeQuestion(q)}>
                  💬 {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="card-header">
            <div className="card-title">{t('voiceConversation')}</div>
            <button className="btn btn-secondary btn-sm" onClick={() => setConversation([{ role: 'assistant', text: t('voiceGreeting') }])}>
              <X size={14} /> {t('clear')}
            </button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 420, marginBottom: 12 }}>
            {conversation.map((msg, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: msg.role === 'user' ? '#ede9fe' : '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
                  {msg.role === 'user' ? '👤' : '🏥'}
                </div>
                <div style={{
                  maxWidth: '78%', padding: '10px 14px', borderRadius: 12, fontSize: 14,
                  background: msg.role === 'user' ? 'var(--primary)' : 'var(--bg)',
                  color: msg.role === 'user' ? '#fff' : 'var(--text)',
                  borderBottomRightRadius: msg.role === 'user' ? 4 : 12,
                  borderBottomLeftRadius: msg.role === 'assistant' ? 4 : 12,
                }}>
                  {msg.text}
                  {msg.role === 'assistant' && (
                    <button onClick={() => speak(msg.text)} style={{ marginLeft: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', verticalAlign: 'middle' }} title="Speak">
                      <Volume2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleTextSubmit} style={{ display: 'flex', gap: 8 }}>
            <input
              className="form-control"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={t('voiceIdle')}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={!textInput.trim()}>
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
