'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Send, Dumbbell, User, LogIn, ShieldAlert } from 'lucide-react';

interface Mensagem {
  role: 'user' | 'assistant';
  content: string;
}

export default function ShapeProSaaS() {
  const [isLogged, setIsLogged] = useState(false);
  const [alunoId, setAlunoId] = useState('');
  const [nomeInput, setNomeInput] = useState('');
  
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusFluxo, setStatusFluxo] = useState('ANAMNESE');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensagens]);

  const lidarComLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomeInput.trim()) return;
    setAlunoId("usr_" + Math.random().toString(36).substr(2, 9));
    setIsLogged(true);
  };

  useEffect(() => {
    if (isLogged) {
      setMensagens([
        { role: 'assistant', content: `Fala ${nomeInput}! Sou o treinador da SHAPE PRO. Vamos mudar o seu físico. Para começar, qual é o seu principal objetivo hoje e se possui alguma lesão?` }
      ]);
    }
  }, [isLogged]);

  const enviarMensagem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const textoUsuario = input;
    setInput('');
    setLoading(true);

    const novoHistorico: Mensagem[] = [...mensagens, { role: 'user', content: textoUsuario }];
    setMensagens(novoHistorico);

    try {
      const res = await fetch('https://shape-pro.onrender.com/api/v1/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aluno_id: alunoId, mensagem: textoUsuario })
      });
      
      const dados = await res.json();
      setMensagens([...novoHistorico, { role: 'assistant', content: dados.resposta }]);
      setStatusFluxo(dados.status_fluxo);
    } catch {
      setMensagens([...novoHistorico, { role: 'assistant', content: 'Erro de conexão com o motor de treino.' }]);
    } finally {
      setLoading(false);
    }
  };

  // GUIA DE CUSTOMIZACAO RAPIDA DE CORES:
  // Fundo principal: bg-[#0E0E10] | Destaques/Botoes: bg-[#FF3333] ou text-[#FF3333]

  if (!isLogged) {
    return (
      <div className="h-screen bg-[#0E0E10] flex items-center justify-center p-4">
        <form onSubmit={lidarComLogin} className="bg-[#16161E] border border-gray-800 p-8 rounded-2xl w-full max-w-md shadow-2xl">
          <div className="flex items-center gap-3 mb-6 justify-center">
            <div className="bg-[#FF3333] p-2.5 rounded-xl text-white"><Dumbbell size={24} /></div>
            <h1 className="text-2xl font-black text-white tracking-widest">SHAPE <span className="text-[#FF3333]">PRO</span></h1>
          </div>
          <p className="text-gray-400 text-sm text-center mb-6">Entre com seu nome para iniciar sua consultoria inteligente de treinos.</p>
          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="Seu nome completo" 
              required
              value={nomeInput}
              onChange={e => setNomeInput(e.target.value)}
              className="w-full bg-[#0E0E10] border border-gray-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#FF3333]"
            />
            <button type="submit" className="w-full bg-[#FF3333] hover:bg-[#cc2929] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all">
              <LogIn size={18} /> Acessar Plataforma
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0E0E10] text-gray-100">
      {/* SIDEBAR */}
      <div className="w-80 bg-[#16161E] border-r border-gray-900 p-6 flex flex-col justify-between hidden md:flex">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-[#FF3333] p-2 rounded-xl text-white"><Dumbbell size={20} /></div>
            <h1 className="text-lg font-black tracking-wider text-white">SHAPE <span className="text-[#FF3333]">PRO</span></h1>
          </div>
          <div className="bg-[#1F1F2E] p-4 rounded-xl border border-gray-800">
            <p className="text-xs text-gray-400 font-bold mb-2 uppercase">Status do Aluno</p>
            <span className="text-xs px-2.5 py-1 rounded bg-[#FF3333]/10 text-[#FF3333] font-bold">{statusFluxo}</span>
          </div>
        </div>
        <div className="p-4 bg-[#1F1F2E] rounded-xl border border-gray-800 flex items-center gap-3">
          <div className="bg-gray-700 w-8 h-8 rounded-full flex items-center justify-center"><User size={16} /></div>
          <span className="text-sm font-bold truncate">{nomeInput}</span>
        </div>
      </div>

      {/* CHAT CONTAINER */}
      <div className="flex-1 flex flex-col h-full">
        <div className="h-16 border-b border-gray-900 bg-[#16161E]/50 flex items-center px-6 justify-between">
          <span className="text-sm font-semibold text-gray-300">Treinador Virtual SHAPE PRO</span>
        </div>

        {/* FEED DE MENSAGENS */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {mensagens.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 max-w-2xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-[#FF3333] text-white' : 'bg-gray-800 text-[#FF3333]'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Dumbbell size={16} />}
              </div>
              <div className={`p-4 rounded-xl text-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-[#FF3333] text-white font-semibold' : 'bg-[#16161E] border border-gray-800 text-gray-200'}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && <p className="text-xs text-gray-500 animate-pulse">Montando inteligencia da resposta...</p>}
          <div ref={chatEndRef} />
        </div>

        {/* INPUT */}
        <div className="p-4 border-t border-gray-900 bg-[#0E0E10]">
          <form onSubmit={enviarMensagem} className="max-w-3xl mx-auto relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Fale com o treinador..."
              className="w-full bg-[#16161E] border border-gray-800 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-[#FF3333]"
            />
            <button type="submit" className="absolute right-2 bg-[#FF3333] p-2 rounded-lg text-white hover:bg-[#cc2929]"><Send size={16} /></button>
          </form>
          <p className="text-center text-[10px] text-gray-600 mt-2 flex items-center justify-center gap-1">
            <ShieldAlert size={12} /> Prescricoes geradas por IA. Consulte sempre um profissional de Educacao Fisica antes de treinar.
          </p>
        </div>
      </div>
    </div>
  );
}
