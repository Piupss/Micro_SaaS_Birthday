import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Phone, 
  User, 
  Gift as GiftIcon, 
  Plus, 
  Trash2, 
  AlertCircle, 
  CheckCircle2, 
  Heart, 
  MessageCircle, 
  Loader2, 
  PartyPopper,
  Sparkles,
  CalendarCheck,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { GiftItem, RSVPRecord, EventSettings } from '../types';
import { formatPhone, normalizePhone, checkDuplicatePhone, checkAuthorizedPhone, submitRSVP } from '../services/rsvpService';

interface RSVPSectionProps {
  gifts: GiftItem[];
  settings: EventSettings;
  selectedGiftId?: string | null;
  onSuccessRSVP?: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const RSVPSection: React.FC<RSVPSectionProps> = ({
  gifts,
  settings,
  selectedGiftId,
  onSuccessRSVP,
  isOpen,
  onClose
}) => {
  const [responsavelNome, setResponsavelNome] = useState('');
  const [celular, setCelular] = useState('');
  const [convidados, setConvidados] = useState<string[]>(['']);
  const [presenteId, setPresenteId] = useState<string>(selectedGiftId || '');
  const [observacoes, setObservacoes] = useState('');

  // Estados de feedback & validação
  const [isCheckingPhone, setIsCheckingPhone] = useState(false);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedRecord, setConfirmedRecord] = useState<RSVPRecord | null>(null);

  // Sincroniza se o usuário selecionou presente em outra seção
  useEffect(() => {
    if (selectedGiftId) {
      setPresenteId(selectedGiftId);
    }
  }, [selectedGiftId]);

  // Fecha o modal com a tecla ESC
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Não renderiza nada se o modal estiver fechado
  if (!isOpen) return null;

  // Sincroniza o primeiro convidado com o nome do responsável se o primeiro convidado estiver vazio
  const handleResponsavelChange = (val: string) => {
    setResponsavelNome(val);
    if (convidados.length === 1 && (!convidados[0] || convidados[0] === responsavelNome)) {
      setConvidados([val]);
    }
  };

  // Tratamento da digitação do telefone com máscara e checagem imediata
  const handlePhoneChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const clean = normalizePhone(rawVal);

    if (clean.length > 11) return; // Limite de 11 dígitos no Brasil (DDD + 9 dígitos)

    const formatted = formatPhone(clean);
    setCelular(formatted);
    setDuplicateError(null);
    setSubmitError(null);

    // Quando atingir 10 ou 11 dígitos, dispara checagem imediata de autorização e duplicidade
    if (clean.length >= 10) {
      setIsCheckingPhone(true);
      try {
        const isAuthorized = await checkAuthorizedPhone(clean);
        if (!isAuthorized) {
          setDuplicateError(
            'Este número de celular não está na lista de convidados. Entre em contato com a organização caso acredite que isso seja um engano.'
          );
          setIsCheckingPhone(false);
          return;
        }

        const result = await checkDuplicatePhone(clean);
        if (result.exists && result.record) {
          const totalPessoas = result.record.convidados?.length || 1;
          setDuplicateError(
            `Este número já confirmou presença para ${result.record.responsavel_nome} com ${totalPessoas} pessoa(s). Caso precise de alterações na lista, entre em contato com a organização.`
          );
        } else {
          setDuplicateError(null);
        }
      } catch (err) {
        console.error('Erro na checagem do telefone:', err);
      } finally {
        setIsCheckingPhone(false);
      }
    }
  };

  // Manipulação de convidados (máximo 5)
  const handleGuestChange = (index: number, value: string) => {
    const updated = [...convidados];
    updated[index] = value;
    setConvidados(updated);
  };

  const addGuest = () => {
    if (convidados.length < 5) {
      setConvidados([...convidados, '']);
    }
  };

  const removeGuest = (index: number) => {
    if (convidados.length > 1) {
      const updated = convidados.filter((_, i) => i !== index);
      setConvidados(updated);
    }
  };

  // Submissão do formulário
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const cleanPhone = normalizePhone(celular);
    if (!responsavelNome.trim()) {
      setSubmitError('Por favor, informe o nome do responsável.');
      return;
    }

    if (cleanPhone.length < 10) {
      setSubmitError('Por favor, informe um número de celular válido com DDD.');
      return;
    }

    // Filtrar convidados preenchidos
    const filledGuests = convidados.map((g) => g.trim()).filter((g) => g.length > 0);
    if (filledGuests.length === 0) {
      setSubmitError('Adicione pelo menos o nome de 1 pessoa que irá ao evento.');
      return;
    }

    if (filledGuests.length > 5) {
      setSubmitError('O limite máximo permitido é de 5 pessoas por família.');
      return;
    }

    if (duplicateError) {
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedGift = gifts.find((g) => g.id === presenteId);

      const res = await submitRSVP({
        responsavel_nome: responsavelNome,
        celular: cleanPhone,
        convidados: filledGuests,
        presente_id: presenteId || null,
        presente_nome: selectedGift ? selectedGift.titulo : null,
        observacoes: observacoes.trim() || null
      });

      if (!res.success) {
        setSubmitError(res.error || 'Ocorreu um erro ao confirmar sua presença.');
      } else if (res.record) {
        setConfirmedRecord(res.record);

        // Lança confete comemorativo
        try {
          confetti({
            particleCount: 110,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FF1493', '#FF69B4', '#D4AF37', '#FFF0F5']
          });
        } catch {
          // Confete silencioso se indisponível
        }

        if (onSuccessRSVP) {
          onSuccessRSVP();
        }
      }
    } catch (err: any) {
      setSubmitError(err.message || 'Falha ao processar confirmação.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reiniciar formulário
  const resetForm = () => {
    setResponsavelNome('');
    setCelular('');
    setConvidados(['']);
    setPresenteId('');
    setObservacoes('');
    setDuplicateError(null);
    setSubmitError(null);
    setConfirmedRecord(null);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-4xl w-full my-8"
      >

        {/* Card do Formulário */}
        <div className="bg-[#FFF8FA] rounded-3xl p-6 sm:p-10 border border-[#FCE7F3] shadow-2xl relative overflow-hidden">
          
          {/* Top highlight bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#FF1493] via-[#D4AF37] to-[#E0115F]" />

          {/* Botão fechar */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 z-10 p-2 rounded-full bg-white/80 hover:bg-white text-slate-500 hover:text-slate-800 shadow-sm transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Cabeçalho do Modal */}
          <div className="text-center max-w-xl mx-auto mb-8 pt-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FF1493] uppercase mb-2">
              <CalendarCheck className="w-4 h-4 text-[#FF1493]" />
              <span>Confirmação de Presença</span>
            </div>
            <h2 className="font-serif-luxury text-2xl sm:text-3xl text-slate-900 font-bold mb-3">
              Sua Presença é Insubstituível
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Por gentileza, confirme a presença da sua família até 15 dias antes do evento para organizarmos cada detalhe com muito carinho.
            </p>
          </div>

          {/* Modal / Tela de Sucesso */}
          {confirmedRecord ? (
            <div className="py-8 px-4 text-center space-y-6">
              <div className="w-18 h-18 rounded-full bg-gradient-to-tr from-[#FF1493] to-[#FF69B4] mx-auto flex items-center justify-center text-white shadow-lg shadow-[#FF1493]/30">
                <PartyPopper className="w-9 h-9" />
              </div>

              <div>
                <h3 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
                  Presença Confirmada com Sucesso! 💗
                </h3>
                <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto">
                  Muito obrigado, <strong className="text-slate-900 font-semibold">{confirmedRecord.responsavel_nome}</strong>! Contamos com a alegria de vocês nesta noite mágica.
                </p>
              </div>

              {/* Resumo do que foi confirmado */}
              <div className="bg-white p-6 rounded-2xl border border-[#FCE7F3] max-w-md mx-auto text-left space-y-3 text-sm shadow-xs">
                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-400 block font-semibold">
                    Celular Cadastrado
                  </span>
                  <span className="font-medium text-slate-800">{formatPhone(confirmedRecord.celular)}</span>
                </div>

                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-400 block font-semibold">
                    Convidados Confirmados ({confirmedRecord.convidados.length})
                  </span>
                  <ul className="list-disc list-inside text-slate-700 font-medium space-y-1 mt-1">
                    {confirmedRecord.convidados.map((name, i) => (
                      <li key={i}>{name}</li>
                    ))}
                  </ul>
                </div>

                {confirmedRecord.presente_nome && (
                  <div>
                    <span className="text-xs uppercase tracking-wider text-slate-400 block font-semibold">
                      Presente Escolhido
                    </span>
                    <span className="text-[#FF1493] font-medium">{confirmedRecord.presente_nome}</span>
                  </div>
                )}

                {confirmedRecord.observacoes && (
                  <div>
                    <span className="text-xs uppercase tracking-wider text-slate-400 block font-semibold">
                      Observações
                    </span>
                    <span className="text-slate-600 text-xs italic">{confirmedRecord.observacoes}</span>
                  </div>
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="#fotos-drive"
                  className="px-6 py-3 bg-gradient-to-r from-[#FF1493] to-[#E0115F] text-white text-sm font-semibold rounded-full shadow-md hover:shadow-lg transition-all"
                >
                  Ver Como Compartilhar Fotos no Drive
                </a>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-5 py-3 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Enviar outra confirmação
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Alerta de Duplicidade (Bloqueio estrito) */}
              {duplicateError && (
                <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-3 shadow-xs">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-amber-950 mb-1">
                      Cadastro já realizado
                    </p>
                    <p className="text-xs sm:text-sm text-amber-800 leading-relaxed mb-3">
                      {duplicateError}
                    </p>
                    {settings.whatsapp_organizador && (
                      <a
                        href={`https://wa.me/55${normalizePhone(settings.whatsapp_organizador)}?text=Ol%C3%A1!%20Gostaria%20de%20ajustar%20a%20confirma%C3%A7%C3%A3o%20de%20presen%C3%A7a%20para%20o%20n%C3%BAmero%20${normalizePhone(celular)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Falar com o Organizador no WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Mensagem de Erro Geral */}
              {submitError && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Linha 1: Nome do Responsável e Celular */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Nome do Responsável pela Família *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="Ex: Carlos Eduardo Barreto"
                      value={responsavelNome}
                      onChange={(e) => handleResponsavelChange(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30 focus:border-[#FF1493] text-sm text-slate-900 transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Celular (WhatsApp) *
                    </label>
                    <span className="text-[11px] text-slate-500">Identificador único</span>
                  </div>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="(11) 98765-4321"
                      value={celular}
                      onChange={handlePhoneChange}
                      className={`w-full pl-10 pr-10 py-3 bg-white rounded-xl border transition-all text-sm text-slate-900 placeholder:text-slate-400 ${
                        duplicateError
                          ? 'border-amber-400 bg-amber-50/30'
                          : 'border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30 focus:border-[#FF1493]'
                      }`}
                    />
                    {isCheckingPhone && (
                      <Loader2 className="w-4 h-4 text-[#FF1493] animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Insira DDD + número. Não é permitida mais de uma confirmação pelo mesmo celular.
                  </p>
                </div>
              </div>

              {/* Lista Dinâmica de Convidados (1 até 5 pessoas) */}
              <div className="pt-2 border-t border-[#FCE7F3]">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Lista de Convidados da Família ({convidados.length} de 5)
                    </label>
                    <p className="text-xs text-slate-500">
                      Inclua o nome completo de cada pessoa que irá com você (máximo 5 pessoas).
                    </p>
                  </div>

                  {/* Botão de adicionar convidados — desaparece ao atingir 5 */}
                  {convidados.length < 5 && (
                    <button
                      type="button"
                      onClick={addGuest}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFF0F5] hover:bg-[#FCE7F3] text-[#FF1493] text-xs font-semibold rounded-lg border border-[#FBCFE8] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Adicionar Convidado</span>
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {convidados.map((guest, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-6 text-xs font-semibold text-slate-400 text-center shrink-0">
                        {idx + 1}º
                      </span>
                      <input
                        type="text"
                        required
                        placeholder={idx === 0 ? 'Nome do responsável' : `Nome do acompanhante ${idx + 1}`}
                        value={guest}
                        onChange={(e) => handleGuestChange(idx, e.target.value)}
                        className="flex-1 px-3.5 py-2.5 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30 focus:border-[#FF1493] text-sm text-slate-900 placeholder:text-slate-400"
                      />
                      {convidados.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeGuest(idx)}
                          className="p-2 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer rounded-lg hover:bg-rose-50"
                          title="Remover acompanhante"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {convidados.length >= 5 && (
                  <p className="text-xs text-[#FF1493] font-medium mt-2">
                    ✓ Limite máximo de 5 convidados atingido para esta família.
                  </p>
                )}
              </div>

              {/* Escolha do Presente (Opcional) */}
              <div className="pt-2 border-t border-[#FCE7F3]">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Escolha um Presente da Lista (Opcional)
                </label>
                <div className="relative">
                  <GiftIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={presenteId}
                    onChange={(e) => setPresenteId(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30 focus:border-[#FF1493] text-sm text-slate-900 transition-all cursor-pointer"
                  >
                    <option value="">Não escolher agora / Preferir livre escolha</option>
                    {gifts.map((g) => {
                      const isReserved = Boolean(g.reservado_por_celular);
                      return (
                        <option key={g.id} value={g.id} disabled={isReserved}>
                          {g.titulo} ({g.categoria}) {isReserved ? '— [Já Escolhido]' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Ao escolher um presente, ele será vinculado à sua família para evitar itens repetidos.
                </p>
              </div>

              {/* Observações / Restrições alimentares */}
              <div className="pt-2 border-t border-[#FCE7F3]">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Observações ou Restrições Alimentares (Opcional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Ex: Uma pessoa na família é vegetariana ou celíaca; comemoração de aniversário conjunto..."
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30 focus:border-[#FF1493] text-sm text-slate-900 placeholder:text-slate-400"
                />
              </div>

              {/* Botão de Envio Principal */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting || Boolean(duplicateError)}
                  className={`w-full py-4 px-6 text-white text-base font-semibold rounded-full shadow-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                    isSubmitting || duplicateError
                      ? 'bg-slate-300 cursor-not-allowed shadow-none'
                      : 'bg-gradient-to-r from-[#FF1493] to-[#E0115F] hover:shadow-xl hover:shadow-[#FF1493]/30 hover:-translate-y-0.5 active:scale-98 cursor-pointer'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Processando confirmação...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Confirmar Presença da Família</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
