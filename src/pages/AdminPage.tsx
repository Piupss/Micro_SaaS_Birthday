import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserCheck, 
  Gift, 
  Search, 
  Download, 
  Trash2, 
  Edit3, 
  Plus, 
  LogOut, 
  Lock, 
  Mail, 
  Key, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle2, 
  Settings, 
  ExternalLink,
  Loader2,
  Calendar,
  X,
  UserPlus,
  PhoneCall,
  Image as ImageIcon,
  Upload
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { 
  getRSVPs, 
  updateRSVP, 
  deleteRSVP, 
  exportRSVPsToCSV, 
  getGifts, 
  addGift, 
  deleteGift,
  getEventSettings,
  saveEventSettings,
  formatPhone,
  normalizePhone,
  getAuthorizedGuests,
  addAuthorizedGuest,
  deleteAuthorizedGuest,
  uploadImage,
  getGalleryImages,
  addGalleryImage,
  deleteGalleryImage
} from '../services/rsvpService';
import { RSVPRecord, GiftItem, EventSettings, AuthorizedGuest, GalleryImage } from '../types';

export const AdminPage: React.FC = () => {
  // Autenticação
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessMsg, setAuthSuccessMsg] = useState<string | null>(null);

  // Dados do Dashboard
  const [activeTab, setActiveTab] = useState<'rsvps' | 'gifts' | 'settings' | 'authorized' | 'images'>('rsvps');
  const [rsvps, setRsvps] = useState<RSVPRecord[]>([]);
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [settings, setSettings] = useState<EventSettings | null>(null);
  const [authorizedGuests, setAuthorizedGuests] = useState<AuthorizedGuest[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Busca e Filtros
  const [searchQuery, setSearchQuery] = useState('');

  // Modal de Edição de RSVP
  const [editingRSVP, setEditingRSVP] = useState<RSVPRecord | null>(null);
  const [editGuests, setEditGuests] = useState<string[]>([]);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Novo Presente
  const [newGiftTitle, setNewGiftTitle] = useState('');
  const [newGiftCategory, setNewGiftCategory] = useState('Geral');
  const [isAddingGift, setIsAddingGift] = useState(false);

  // Novo Convidado Autorizado
  const [newGuestPhone, setNewGuestPhone] = useState('');
  const [newGuestFamily, setNewGuestFamily] = useState('');
  const [isAddingGuest, setIsAddingGuest] = useState(false);
  const [addGuestError, setAddGuestError] = useState<string | null>(null);

  // Upload de Imagens
  const [isUploadingHero, setIsUploadingHero] = useState(false);
  const [isUploadingAbout, setIsUploadingAbout] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [imageUploadSuccess, setImageUploadSuccess] = useState<string | null>(null);

  // Configurações
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Checar sessão do Supabase ao montar
  useEffect(() => {
    // Adicionar meta tag noindex dinamicamente
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);

    const checkSession = async () => {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data } = await supabase.auth.getSession();
          if (data.session) {
            setIsAuthenticated(true);
          }
        } catch (err) {
          console.warn('Erro ao checar sessão:', err);
        }
      }
    };
    checkSession();

    return () => {
      if (document.head.contains(meta)) {
        document.head.removeChild(meta);
      }
    };
  }, []);

  // Carregar dados quando autenticado
  const fetchData = async () => {
    setIsLoadingData(true);
    try {
      const [rsvpsData, giftsData, settingsData, authorizedData, galleryData] = await Promise.all([
        getRSVPs(),
        getGifts(),
        getEventSettings(),
        getAuthorizedGuests(),
        getGalleryImages()
      ]);
      setRsvps(rsvpsData);
      setGifts(giftsData);
      setSettings(settingsData);
      setAuthorizedGuests(authorizedData);
      setGalleryImages(galleryData);
    } catch (err) {
      console.error('Erro ao buscar dados:', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  // Login com Supabase Auth
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccessMsg(null);
    setAuthLoading(true);

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) {
          throw error;
        }

        if (data.user) {
          setIsAuthenticated(true);
        }
      } catch (err: any) {
        setAuthError(err.message || 'Falha na autenticação com o Supabase.');
      } finally {
        setAuthLoading(false);
      }
    } else {
      // Modo preview / teste local imediato
      if (email.trim() && password.length >= 6) {
        setIsAuthenticated(true);
      } else {
        setAuthError('Digite um e-mail e uma senha de no mínimo 6 dígitos para acessar.');
      }
      setAuthLoading(false);
    }
  };

  // Criar primeiro usuário admin no Supabase se ainda não existir
  const handleSignUpAdmin = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthError('Configure as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env primeiro.');
      return;
    }
    if (!email || !password || password.length < 6) {
      setAuthError('Preencha um e-mail válido e uma senha com pelo menos 6 caracteres para cadastrar o admin.');
      return;
    }
    setAuthLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password
      });
      if (error) throw error;
      setAuthSuccessMsg('Usuário criado com sucesso no Supabase! Verifique se recebeu confirmação de e-mail ou tente fazer o login.');
    } catch (err: any) {
      setAuthError(err.message || 'Erro ao registrar usuário admin.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error(err);
      }
    }
    setIsAuthenticated(false);
  };

  // Ações sobre RSVP
  const handleDeleteRSVP = async (rsvp: RSVPRecord) => {
    if (window.confirm(`Deseja realmente excluir a confirmação de "${rsvp.responsavel_nome}"? Isso liberará o telefone para uma nova confirmação.`)) {
      await deleteRSVP(rsvp.id, rsvp.celular);
      fetchData();
    }
  };

  const openEditModal = (rsvp: RSVPRecord) => {
    setEditingRSVP({ ...rsvp });
    setEditGuests([...rsvp.convidados]);
  };

  const handleSaveEdit = async () => {
    if (!editingRSVP) return;
    setIsSavingEdit(true);

    const validGuests = editGuests.map((g) => g.trim()).filter((g) => g.length > 0);
    if (validGuests.length === 0) {
      alert('A família deve ter pelo menos 1 convidado.');
      setIsSavingEdit(false);
      return;
    }
    if (validGuests.length > 5) {
      alert('Máximo de 5 convidados por família.');
      setIsSavingEdit(false);
      return;
    }

    const res = await updateRSVP(editingRSVP.id, {
      responsavel_nome: editingRSVP.responsavel_nome,
      convidados: validGuests,
      presente_nome: editingRSVP.presente_nome,
      observacoes: editingRSVP.observacoes
    });

    if (res.success) {
      setEditingRSVP(null);
      fetchData();
    } else {
      alert(res.error || 'Erro ao salvar alterações.');
    }
    setIsSavingEdit(false);
  };

  // Ações de Presentes
  const handleAddGift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGiftTitle.trim()) return;
    setIsAddingGift(true);
    await addGift({ titulo: newGiftTitle, categoria: newGiftCategory });
    setNewGiftTitle('');
    setIsAddingGift(false);
    fetchData();
  };

  const handleDeleteGift = async (id: string) => {
    if (window.confirm('Deseja excluir esta sugestão de presente?')) {
      await deleteGift(id);
      fetchData();
    }
  };

  // Ações de Convidados Autorizados
  const handleAddAuthorizedGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddGuestError(null);
    if (!newGuestPhone.trim()) return;
    setIsAddingGuest(true);
    const res = await addAuthorizedGuest(newGuestPhone, newGuestFamily);
    if (res.success) {
      setNewGuestPhone('');
      setNewGuestFamily('');
      fetchData();
    } else {
      setAddGuestError(res.error || 'Erro ao adicionar número autorizado.');
    }
    setIsAddingGuest(false);
  };

  const handleDeleteAuthorizedGuest = async (id: string) => {
    if (window.confirm('Deseja remover este número da lista de autorizados? Ele não poderá mais confirmar presença.')) {
      await deleteAuthorizedGuest(id);
      fetchData();
    }
  };

  // Upload da imagem do Hero
  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setImageUploadError(null);
    setImageUploadSuccess(null);
    setIsUploadingHero(true);

    const res = await uploadImage(file, 'hero');
    if (res.success && res.url) {
      const updatedSettings = { ...settings, hero_image_url: res.url };
      setSettings(updatedSettings);
      await saveEventSettings(updatedSettings);
      setImageUploadSuccess('Imagem do Hero atualizada com sucesso!');
      setTimeout(() => setImageUploadSuccess(null), 3000);
    } else {
      setImageUploadError(res.error || 'Erro ao enviar imagem do Hero.');
    }
    setIsUploadingHero(false);
    e.target.value = '';
  };

  // Upload da imagem do About
  const handleAboutImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setImageUploadError(null);
    setImageUploadSuccess(null);
    setIsUploadingAbout(true);

    const res = await uploadImage(file, 'about');
    if (res.success && res.url) {
      const updatedSettings = { ...settings, about_image_url: res.url };
      setSettings(updatedSettings);
      await saveEventSettings(updatedSettings);
      setImageUploadSuccess('Imagem "Sobre" atualizada com sucesso!');
      setTimeout(() => setImageUploadSuccess(null), 3000);
    } else {
      setImageUploadError(res.error || 'Erro ao enviar imagem "Sobre".');
    }
    setIsUploadingAbout(false);
    e.target.value = '';
  };

  // Upload de nova imagem para a Galeria
  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploadError(null);
    setImageUploadSuccess(null);
    setIsUploadingGallery(true);

    const uploadRes = await uploadImage(file, 'gallery');
    if (uploadRes.success && uploadRes.url) {
      const addRes = await addGalleryImage(uploadRes.url);
      if (addRes.success) {
        setImageUploadSuccess('Imagem adicionada à galeria!');
        setTimeout(() => setImageUploadSuccess(null), 3000);
        fetchData();
      } else {
        setImageUploadError(addRes.error || 'Erro ao salvar imagem na galeria.');
      }
    } else {
      setImageUploadError(uploadRes.error || 'Erro ao enviar imagem para a galeria.');
    }
    setIsUploadingGallery(false);
    e.target.value = '';
  };

  const handleDeleteGalleryImage = async (id: string) => {
    if (window.confirm('Deseja remover esta imagem da galeria?')) {
      await deleteGalleryImage(id);
      fetchData();
    }
  };

  // Salvar Configurações
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setIsSavingSettings(true);
    await saveEventSettings(settings);
    setIsSavingSettings(false);
    setSettingsSuccess(true);
    setTimeout(() => setSettingsSuccess(false), 3000);
  };

  // Cálculo de KPIs
  const totalFamilias = rsvps.length;
  const totalPessoas = rsvps.reduce((acc, curr) => acc + (curr.convidados?.length || 0), 0);
  const totalPresentesEscolhidos = rsvps.filter((r) => r.presente_nome).length;

  // Filtro de Busca
  const filteredRSVPs = rsvps.filter((r) => {
    const q = searchQuery.toLowerCase().trim();
    const cleanQ = normalizePhone(q);
    return (
      r.responsavel_nome.toLowerCase().includes(q) ||
      (cleanQ && r.celular.includes(cleanQ)) ||
      r.convidados.some((g) => g.toLowerCase().includes(q)) ||
      (r.presente_nome && r.presente_nome.toLowerCase().includes(q))
    );
  });

  // Se NÃO estiver autenticado: Tela de Login
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFF5F8] via-[#FFF8FA] to-[#FCE7F3] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-[#FCE7F3] shadow-xl">
          
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#FF1493] to-[#E0115F] mx-auto flex items-center justify-center text-white mb-4 shadow-md shadow-[#FF1493]/20">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="font-serif-luxury text-2xl font-bold text-slate-900">
              Área Administrativa
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Controle de RSVP • 15 Anos Pietra Leticia
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-amber-950">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Supabase em Modo Demonstração</span>
              </div>
              <p className="text-amber-800 leading-relaxed">
                As chaves no <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">.env</code> ainda não foram configuradas. Você pode entrar digitando qualquer e-mail e senha (mínimo 6 caracteres) para testar o painel imediatamente.
              </p>
            </div>
          )}

          {authError && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {authSuccessMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{authSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                E-mail de Administrador
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="admin@pietra15.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30 focus:border-[#FF1493] text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Senha de Acesso
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30 focus:border-[#FF1493] text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 bg-gradient-to-r from-[#FF1493] to-[#E0115F] text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {authLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Autenticando...</span>
                </>
              ) : (
                <span>Entrar no Painel</span>
              )}
            </button>

            {isSupabaseConfigured && (
              <button
                type="button"
                onClick={handleSignUpAdmin}
                className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 transition-colors text-center"
              >
                Cadastrar este e-mail como novo admin no Supabase
              </button>
            )}
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF1493] hover:text-[#E0115F] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Convite Principal</span>
            </Link>
          </div>

        </div>
      </div>
    );
  }

  // Dashboard Autenticado
  return (
    <div className="min-h-screen bg-[#FFF8FA] text-slate-800">
      
      {/* Top Header do Painel */}
      <header className="bg-white border-b border-[#FCE7F3] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#FF1493] to-[#E0115F] flex items-center justify-center text-white font-bold text-sm">
              P
            </div>
            <div>
              <h1 className="font-serif-luxury text-base sm:text-lg font-bold text-slate-900 leading-tight">
                Painel da Debutante
              </h1>
              <span className="text-[11px] text-slate-400 block -mt-0.5">
                Pietra Leticia • Gestão de Confirmações
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 rounded-lg border border-slate-200 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Ver Convite Público</span>
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        
        {/* Cartões de Indicadores (KPIs) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white p-5 rounded-2xl border border-[#FCE7F3] shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#FFF0F5] text-[#FF1493] flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block">
                Famílias Confirmadas
              </span>
              <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                {totalFamilias}
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#FCE7F3] shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block">
                Total de Pessoas Confirmadas
              </span>
              <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                {totalPessoas}
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#FCE7F3] shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block">
                Presentes Escolhidos
              </span>
              <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                {totalPresentesEscolhidos}
              </span>
            </div>
          </div>
        </div>

        {/* Abas de Navegação do Painel */}
        <div className="flex items-center gap-2 border-b border-[#FCE7F3] pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('rsvps')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'rsvps'
                ? 'bg-[#FF1493] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Lista de Confirmações ({rsvps.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('gifts')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'gifts'
                ? 'bg-[#FF1493] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>Gerenciar Presentes ({gifts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'settings'
                ? 'bg-[#FF1493] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Configurações do Evento</span>
          </button>

          <button
            onClick={() => setActiveTab('authorized')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'authorized'
                ? 'bg-[#FF1493] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <PhoneCall className="w-4 h-4" />
            <span>Convidados Autorizados ({authorizedGuests.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('images')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'images'
                ? 'bg-[#FF1493] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Imagens ({galleryImages.length + 2})</span>
          </button>
        </div>

        {/* ABA 1: TABELA DE CONFIRMAÇÕES (RSVP) */}
        {activeTab === 'rsvps' && (
          <div className="bg-white rounded-2xl border border-[#FCE7F3] shadow-xs overflow-hidden">
            
            {/* Barra de Ferramentas da Tabela */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar por nome, telefone ou presente..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30 focus:border-[#FF1493] text-slate-900"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => exportRSVPsToCSV(rsvps)}
                  disabled={rsvps.length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-xl shadow-xs transition-colors cursor-pointer disabled:bg-slate-200 disabled:cursor-not-allowed"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar Lista em CSV</span>
                </button>
              </div>
            </div>

            {/* Tabela de Dados */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF8FA] text-slate-500 uppercase font-semibold border-b border-slate-100">
                  <tr>
                    <th className="py-3.5 px-4">Responsável</th>
                    <th className="py-3.5 px-4">Celular</th>
                    <th className="py-3.5 px-4 text-center">Qtd. Convidados</th>
                    <th className="py-3.5 px-4">Nomes dos Convidados</th>
                    <th className="py-3.5 px-4">Presente Escolhido</th>
                    <th className="py-3.5 px-4">Observações</th>
                    <th className="py-3.5 px-4">Data Confirmação</th>
                    <th className="py-3.5 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRSVPs.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        Nenhuma confirmação encontrada.
                      </td>
                    </tr>
                  ) : (
                    filteredRSVPs.map((rsvp) => (
                      <tr key={rsvp.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-slate-900">
                          {rsvp.responsavel_nome}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-mono">
                          {formatPhone(rsvp.celular)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-pink-50 text-[#FF1493] font-bold font-mono border border-pink-100">
                            {rsvp.convidados?.length || 1}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="text-slate-700 truncate" title={rsvp.convidados.join(', ')}>
                            {rsvp.convidados.join(', ')}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          {rsvp.presente_nome ? (
                            <span className="text-[#FF1493] font-medium">{rsvp.presente_nome}</span>
                          ) : (
                            <span className="text-slate-400 italic">Não selecionado</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          {rsvp.observacoes ? (
                            <p className="text-slate-600 truncate" title={rsvp.observacoes}>
                              {rsvp.observacoes}
                            </p>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                          {new Date(rsvp.created_at).toLocaleDateString('pt-BR')} às{' '}
                          {new Date(rsvp.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => openEditModal(rsvp)}
                              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                              title="Editar confirmação"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteRSVP(rsvp)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Excluir confirmação"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ABA 2: GERENCIAR SUGESTÕES DE PRESENTES */}
        {activeTab === 'gifts' && (
          <div className="space-y-6">
            
            {/* Formulário para adicionar novo presente */}
            <div className="bg-white p-5 rounded-2xl border border-[#FCE7F3] shadow-xs">
              <h3 className="font-serif-luxury text-base font-bold text-slate-900 mb-4">
                Adicionar Nova Sugestão de Presente
              </h3>
              <form onSubmit={handleAddGift} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-6">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Título do Presente
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Secador de Cabelo Taiff 2000W"
                    value={newGiftTitle}
                    onChange={(e) => setNewGiftTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Categoria
                  </label>
                  <select
                    value={newGiftCategory}
                    onChange={(e) => setNewGiftCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30"
                  >
                    <option value="Beleza & Perfumaria">Beleza & Perfumaria</option>
                    <option value="Moda & Acessórios">Moda & Acessórios</option>
                    <option value="Eletrônicos & Fotos">Eletrônicos & Fotos</option>
                    <option value="Quarto & Decoração">Quarto & Decoração</option>
                    <option value="Cultura & Experiências">Cultura & Experiências</option>
                    <option value="Geral">Geral</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={isAddingGift}
                    className="w-full py-2 bg-[#FF1493] hover:bg-[#E0115F] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Adicionar</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Lista de Presentes Existentes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gifts.map((g) => {
                const isClaimed = Boolean(g.reservado_por_celular);
                return (
                  <div
                    key={g.id}
                    className="bg-white p-4 rounded-xl border border-[#FCE7F3] shadow-xs flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        {g.categoria}
                      </span>
                      <h4 className="font-semibold text-sm text-slate-900 leading-snug">
                        {g.titulo}
                      </h4>
                      {isClaimed && (
                        <span className="inline-block mt-1 text-[11px] text-emerald-700 font-medium">
                          ✓ Escolhido por {formatPhone(g.reservado_por_celular!)}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteGift(g.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer shrink-0"
                      title="Excluir sugestão"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* ABA 3: CONFIGURAÇÕES DO EVENTO */}
        {activeTab === 'settings' && settings && (
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#FCE7F3] shadow-xs max-w-3xl">
            <h3 className="font-serif-luxury text-xl font-bold text-slate-900 mb-2">
              Configurações da Festa de 15 Anos
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Edite as informações da debutante, horário, endereço e links externos exibidos na landing page.
            </p>

            {settingsSuccess && (
              <div className="mb-6 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Configurações salvas com sucesso!</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nome da Debutante
                  </label>
                  <input
                    type="text"
                    value={settings.debutante_nome}
                    onChange={(e) => setSettings({ ...settings, debutante_nome: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Data e Horário (ISO / Texto)
                  </label>
                  <input
                    type="text"
                    value={settings.data_evento}
                    onChange={(e) => setSettings({ ...settings, data_evento: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Ex: 2026-11-15T20:00:00-03:00</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Local / Espaço
                  </label>
                  <input
                    type="text"
                    value={settings.local_nome}
                    onChange={(e) => setSettings({ ...settings, local_nome: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Endereço Completo
                  </label>
                  <input
                    type="text"
                    value={settings.endereco}
                    onChange={(e) => setSettings({ ...settings, endereco: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  URL da Pasta Compartilhada no Google Drive (para QR Code)
                </label>
                <input
                  type="url"
                  value={settings.google_drive_url}
                  onChange={(e) => setSettings({ ...settings, google_drive_url: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 font-mono"
                  placeholder="https://drive.google.com/drive/folders/..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Dress Code (Título)
                  </label>
                  <input
                    type="text"
                    value={settings.dress_code}
                    onChange={(e) => setSettings({ ...settings, dress_code: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    WhatsApp do Cerimonial / Organizador
                  </label>
                  <input
                    type="text"
                    value={settings.whatsapp_organizador}
                    onChange={(e) => setSettings({ ...settings, whatsapp_organizador: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 font-mono"
                    placeholder="11999998888"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Descrição do Dress Code
                </label>
                <textarea
                  rows={2}
                  value={settings.dress_code_descricao}
                  onChange={(e) => setSettings({ ...settings, dress_code_descricao: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSavingSettings}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#FF1493] to-[#E0115F] text-white font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {isSavingSettings ? 'Salvando...' : 'Salvar Configurações'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ABA 4: CONVIDADOS AUTORIZADOS */}
        {activeTab === 'authorized' && (
          <div className="space-y-6">

            {/* Formulário para adicionar novo número autorizado */}
            <div className="bg-white p-5 rounded-2xl border border-[#FCE7F3] shadow-xs">
              <h3 className="font-serif-luxury text-base font-bold text-slate-900 mb-1">
                Adicionar Número Autorizado
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Apenas celulares cadastrados aqui conseguem confirmar presença no site.
              </p>

              {addGuestError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{addGuestError}</span>
                </div>
              )}

              <form onSubmit={handleAddAuthorizedGuest} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-5">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Celular (com DDD)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 11999998888"
                    value={newGuestPhone}
                    onChange={(e) => setNewGuestPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30 font-mono"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nome da Família (opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Família Barreto"
                    value={newGuestFamily}
                    onChange={(e) => setNewGuestFamily(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF1493]/30"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={isAddingGuest}
                    className="w-full py-2 bg-[#FF1493] hover:bg-[#E0115F] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Adicionar</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Lista de Números Autorizados */}
            <div className="bg-white rounded-2xl border border-[#FCE7F3] shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFF8FA] text-slate-500 uppercase font-semibold border-b border-slate-100">
                    <tr>
                      <th className="py-3.5 px-4">Celular</th>
                      <th className="py-3.5 px-4">Família</th>
                      <th className="py-3.5 px-4">Cadastrado em</th>
                      <th className="py-3.5 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {authorizedGuests.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-slate-400">
                          Nenhum número autorizado cadastrado ainda.
                        </td>
                      </tr>
                    ) : (
                      authorizedGuests.map((guest) => (
                        <tr key={guest.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono text-slate-900">
                            {formatPhone(guest.celular)}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">
                            {guest.nome_familia || <span className="text-slate-300">—</span>}
                          </td>
                          <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                            {new Date(guest.created_at).toLocaleDateString('pt-BR')}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => handleDeleteAuthorizedGuest(guest.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Remover número"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ABA 5: IMAGENS DO SITE */}
        {activeTab === 'images' && settings && (
          <div className="space-y-6">

            {imageUploadError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{imageUploadError}</span>
              </div>
            )}

            {imageUploadSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{imageUploadSuccess}</span>
              </div>
            )}

            {/* Imagem do Hero */}
            <div className="bg-white p-5 rounded-2xl border border-[#FCE7F3] shadow-xs">
              <h3 className="font-serif-luxury text-base font-bold text-slate-900 mb-1">
                Imagem Principal (Hero)
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Foto de destaque exibida no topo da landing page.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-32 h-40 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  {settings.hero_image_url ? (
                    <img src={settings.hero_image_url} alt="Hero atual" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}
                </div>

                <label className="flex-1 w-full">
                  <div className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 bg-[#FF1493] hover:bg-[#E0115F] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors">
                    {isUploadingHero ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>Trocar Imagem</span>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleHeroImageUpload}
                    disabled={isUploadingHero}
                    className="hidden"
                  />
                  <p className="text-[11px] text-slate-400 mt-2">JPG, PNG ou WEBP, até 5MB.</p>
                </label>
              </div>
            </div>

            {/* Imagem do About */}
            <div className="bg-white p-5 rounded-2xl border border-[#FCE7F3] shadow-xs">
              <h3 className="font-serif-luxury text-base font-bold text-slate-900 mb-1">
                Imagem "Sobre a Debutante"
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Foto exibida na seção "Sobre" da landing page.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-32 h-24 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  {settings.about_image_url ? (
                    <img src={settings.about_image_url} alt="About atual" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}
                </div>

                <label className="flex-1 w-full">
                  <div className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 bg-[#FF1493] hover:bg-[#E0115F] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors">
                    {isUploadingAbout ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>Trocar Imagem</span>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAboutImageUpload}
                    disabled={isUploadingAbout}
                    className="hidden"
                  />
                  <p className="text-[11px] text-slate-400 mt-2">JPG, PNG ou WEBP, até 5MB.</p>
                </label>
              </div>
            </div>

            {/* Galeria de Fotos */}
            <div className="bg-white p-5 rounded-2xl border border-[#FCE7F3] shadow-xs">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-serif-luxury text-base font-bold text-slate-900">
                  Galeria de Momentos
                </h3>
                <label>
                  <div className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFF0F5] hover:bg-[#FCE7F3] text-[#FF1493] text-xs font-semibold rounded-xl border border-[#FBCFE8] transition-colors">
                    {isUploadingGallery ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Adicionar Foto</span>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleGalleryImageUpload}
                    disabled={isUploadingGallery}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Fotos exibidas no grid da seção Galeria.
              </p>

              {galleryImages.length === 0 ? (
                <div className="py-10 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                  Nenhuma foto na galeria ainda.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {galleryImages.map((img) => (
                    <div key={img.id} className="relative group rounded-xl overflow-hidden aspect-[3/4] bg-slate-100 border border-slate-200">
                      <img src={img.url} alt={img.titulo || 'Foto da galeria'} className="w-full h-full object-cover" />
                      <button
                        onClick={() => handleDeleteGalleryImage(img.id)}
                        className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white text-rose-600 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Remover foto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </div>

      {/* Modal de Edição de RSVP */}
      {editingRSVP && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-serif-luxury text-lg font-bold text-slate-900">
                Editar Confirmação de Família
              </h3>
              <button
                onClick={() => setEditingRSVP(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nome do Responsável
                </label>
                <input
                  type="text"
                  value={editingRSVP.responsavel_nome}
                  onChange={(e) => setEditingRSVP({ ...editingRSVP, responsavel_nome: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Celular (Identificador Único)
                </label>
                <input
                  type="text"
                  disabled
                  value={formatPhone(editingRSVP.celular)}
                  className="w-full px-3 py-2 bg-slate-100 text-slate-500 rounded-xl border border-slate-200 cursor-not-allowed font-mono"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700">
                    Acompanhantes ({editGuests.length} de 5)
                  </label>
                  {editGuests.length < 5 && (
                    <button
                      type="button"
                      onClick={() => setEditGuests([...editGuests, ''])}
                      className="text-[#FF1493] font-semibold text-[11px] hover:underline"
                    >
                      + Adicionar
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {editGuests.map((guest, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={guest}
                        onChange={(e) => {
                          const updated = [...editGuests];
                          updated[idx] = e.target.value;
                          setEditGuests(updated);
                        }}
                        className="flex-1 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-900"
                      />
                      {editGuests.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setEditGuests(editGuests.filter((_, i) => i !== idx))}
                          className="p-1.5 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Presente
                </label>
                <input
                  type="text"
                  value={editingRSVP.presente_nome || ''}
                  onChange={(e) => setEditingRSVP({ ...editingRSVP, presente_nome: e.target.value })}
                  placeholder="Nome do presente ou em branco"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Observações
                </label>
                <textarea
                  rows={2}
                  value={editingRSVP.observacoes || ''}
                  onChange={(e) => setEditingRSVP({ ...editingRSVP, observacoes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-900"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingRSVP(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isSavingEdit}
                className="px-5 py-2 text-xs font-semibold bg-[#FF1493] text-white rounded-xl shadow-xs hover:bg-[#E0115F] transition-colors cursor-pointer"
              >
                {isSavingEdit ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
