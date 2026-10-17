import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { RSVPRecord, GiftItem, EventSettings, AuthorizedGuest, GalleryImage } from '../types';

// Normaliza telefone para apenas dígitos
export const normalizePhone = (phone: string): string => {
  return phone.replace(/\D/g, '');
};

// Formata telefone brasileiro para exibição amigável
export const formatPhone = (digits: string): string => {
  const clean = normalizePhone(digits);
  if (!clean) return '';
  if (clean.length <= 2) return `(${clean}`;
  if (clean.length <= 6) return `(${clean.slice(0, 2)}) ${clean.slice(2)}`;
  if (clean.length <= 10) {
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 6)}-${clean.slice(6)}`;
  }
  return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7, 11)}`;
};

const DEFAULT_SETTINGS: EventSettings = {
  id: 'pietra15',
  debutante_nome: 'Pietra Leticia Berlanda Barreto',
  subtitulo: 'Meus 15 Anos • Uma Noite de Conto de Fadas',
  data_evento: '2026-11-21T18:00:00-03:00',
  local_nome: 'Edifício Residencial Gran España',
  endereco: 'R. 53, 481 - Jardim Goiás, Goiânia - GO, 74810-210',
  cidade_estado: 'Goiânia - GO',
  google_maps_embed: 'https://www.google.com/maps?q=-16.6998249,-49.2435983&z=16&output=embed',
  google_maps_link: 'https://www.google.com/maps/place/Residencial+Gran+Espa%C3%B1a/@-16.6998249,-49.2435983,17z/data=!3m1!4b1!4m6!3m5!1s0x935ef1a807ffffff:0x169b7fdd05cee7dc!8m2!3d-16.6998249!4d-49.2435983!16s%2Fg%2F1tfc32y5?entry=ttu&g_ep=EgoyMDI2MTAxNC4wIKXMDSoASAFQAw%3D%3D',
  google_drive_url: 'https://drive.google.com/drive/folders/15AnosPietraLeticiaExemplo',
  dress_code: 'Traje Passeio Completo / Gala',
  dress_code_descricao: 'Venha radiante! Vestidos longos ou midi elegantes para as mulheres e social para os rapazes.',
  horario_chegada: 'Recepção às 18h00 • Início da Cerimônia às 20h00',
  whatsapp_organizador: '+5562983098965',
  nome_organizador: 'Cerimonial & Assessoria Berlanda'
};

const DEFAULT_GIFTS: GiftItem[] = [
  { id: '1', titulo: 'Perfume Miss Dior / Chanel', categoria: 'Beleza & Perfumaria', created_at: new Date().toISOString() },
  { id: '2', titulo: 'Paleta de Maquiagem Sephora Collection', categoria: 'Maquiagem', created_at: new Date().toISOString() },
  { id: '3', titulo: 'Escova Secadora Modeladora', categoria: 'Cuidados Pessoais', created_at: new Date().toISOString() },
  { id: '4', titulo: 'Colar de Prata 925 com Ponto de Luz', categoria: 'Joias & Acessórios', created_at: new Date().toISOString() },
  { id: '5', titulo: 'Bolsa Tiracolo Elegante', categoria: 'Moda & Acessórios', created_at: new Date().toISOString() },
  { id: '6', titulo: 'Câmera Instantânea Fujifilm Instax', categoria: 'Eletrônicos & Fotos', created_at: new Date().toISOString() },
  { id: '7', titulo: 'Fone de Ouvido Bluetooth JBL', categoria: 'Eletrônicos', created_at: new Date().toISOString() },
  { id: '8', titulo: 'Livro Especial Edição de Colecionador', categoria: 'Cultura & Leitura', created_at: new Date().toISOString() },
  { id: '9', titulo: 'Voucher Spa Day Relaxante', categoria: 'Experiências', created_at: new Date().toISOString() },
  { id: '10', titulo: 'Luminária Projetor Galáxia / Estrelas', categoria: 'Quarto & Decoração', created_at: new Date().toISOString() }
];

const INITIAL_DEMO_RSVPS: RSVPRecord[] = [
  {
    id: 'demo-1',
    responsavel_nome: 'Mariana Silva Barreto',
    celular: '11988887777',
    convidados: ['Mariana Silva Barreto', 'Carlos Eduardo Barreto', 'Sofia Barreto'],
    presente_nome: 'Câmera Instantânea Fujifilm Instax',
    observacoes: 'Sem restrições alimentares. Estamos muito ansiosos!',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'demo-2',
    responsavel_nome: 'Rodrigo Mendonça',
    celular: '11977776666',
    convidados: ['Rodrigo Mendonça', 'Camila Mendonça'],
    presente_nome: 'Colar de Prata 925 com Ponto de Luz',
    observacoes: 'Uma pessoa é vegetariana.',
    created_at: new Date(Date.now() - 86400000).toISOString()
  }
];

const STORAGE_KEYS = {
  SETTINGS: 'pietra_15_settings',
  GIFTS: 'pietra_15_gifts',
  RSVPS: 'pietra_15_rsvps'
};

// Funções de armazenamento local
const getLocalRSVPs = (): RSVPRecord[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RSVPS);
    return raw ? JSON.parse(raw) : INITIAL_DEMO_RSVPS;
  } catch {
    return INITIAL_DEMO_RSVPS;
  }
};

const saveLocalRSVPs = (list: RSVPRecord[]) => {
  localStorage.setItem(STORAGE_KEYS.RSVPS, JSON.stringify(list));
};

const getLocalGifts = (): GiftItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GIFTS);
    return raw ? JSON.parse(raw) : DEFAULT_GIFTS;
  } catch {
    return DEFAULT_GIFTS;
  }
};

const saveLocalGifts = (list: GiftItem[]) => {
  localStorage.setItem(STORAGE_KEYS.GIFTS, JSON.stringify(list));
};

export const getEventSettings = async (): Promise<EventSettings> => {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('event_settings')
        .select('*')
        .eq('id', 'pietra15')
        .single();
      if (!error && data) {
        return { ...DEFAULT_SETTINGS, ...data };
      }
    } catch (err) {
      console.warn('Erro ao carregar configurações do Supabase, usando local:', err);
    }
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveEventSettings = async (settings: EventSettings): Promise<boolean> => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('event_settings')
        .upsert(settings, { onConflict: 'id' });
      if (error) throw error;
      return true;
    } catch (err) {
      console.error('Erro ao salvar configurações no Supabase:', err);
      return false;
    }
  }
  return true;
};

// Upload genérico de imagem para o bucket do Supabase Storage
export const uploadImage = async (
  file: File,
  folder: string = 'uploads'
): Promise<{ success: boolean; url?: string; error?: string }> => {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, error: 'Supabase não configurado.' };
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (!allowedTypes.includes(file.type)) {
    return { success: false, error: 'Formato de imagem inválido. Use JPG, PNG ou WEBP.' };
  }

  const maxSizeBytes = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSizeBytes) {
    return { success: false, error: 'A imagem deve ter no máximo 5MB.' };
  }

  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('event-images')
      .upload(fileName, file, { cacheControl: '3600', upsert: false });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage
      .from('event-images')
      .getPublicUrl(fileName);

    return { success: true, url: publicUrlData.publicUrl };
  } catch (err: any) {
    console.error('Erro ao fazer upload da imagem:', err);
    return { success: false, error: err.message || 'Erro ao enviar imagem.' };
  }
};

// Listar imagens da galeria, ordenadas
export const getGalleryImages = async (): Promise<GalleryImage[]> => {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('gallery_images')
        .select('*')
        .order('ordem', { ascending: true });
      if (!error && data) return data;
    } catch (err) {
      console.warn('Erro ao carregar galeria do Supabase:', err);
    }
  }
  return [];
};

// Adicionar uma imagem na galeria (após upload)
export const addGalleryImage = async (
  url: string,
  titulo?: string,
  subtitulo?: string
): Promise<{ success: boolean; error?: string }> => {
  if (isSupabaseConfigured && supabase) {
    try {
      const { count } = await supabase
        .from('gallery_images')
        .select('*', { count: 'exact', head: true });

      const { error } = await supabase.from('gallery_images').insert({
        url,
        titulo: titulo?.trim() || null,
        subtitulo: subtitulo?.trim() || null,
        ordem: count || 0
      });
      if (error) throw error;
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Erro ao adicionar imagem na galeria.' };
    }
  }
  return { success: false, error: 'Supabase não configurado.' };
};

// Remover uma imagem da galeria
export const deleteGalleryImage = async (id: string): Promise<boolean> => {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('gallery_images').delete().eq('id', id);
      return true;
    } catch (err) {
      console.error('Erro ao remover imagem da galeria:', err);
      return false;
    }
  }
  return false;
};

// Checagem de telefone duplicado
export const checkDuplicatePhone = async (
  rawPhone: string
): Promise<{ exists: boolean; record?: RSVPRecord }> => {
  const normalized = normalizePhone(rawPhone);
  if (!normalized) return { exists: false };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('rsvps')
        .select('*')
        .eq('celular', normalized)
        .maybeSingle();

      if (!error && data) {
        return {
          exists: true,
          record: {
            ...data,
            convidados: Array.isArray(data.convidados) ? data.convidados : []
          }
        };
      }
    } catch (err) {
      console.warn('Erro ao consultar duplicidade no Supabase:', err);
    }
  }

  // Fallback local
  const localList = getLocalRSVPs();
  const found = localList.find((r) => r.celular === normalized);
  return {
    exists: Boolean(found),
    record: found
  };
};

// Checagem se o celular está na lista de convidados autorizados
export const checkAuthorizedPhone = async (rawPhone: string): Promise<boolean> => {
  const normalized = normalizePhone(rawPhone);
  if (!normalized) return false;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('convidados_autorizados')
        .select('id')
        .eq('celular', normalized)
        .maybeSingle();

      if (!error) {
        return Boolean(data);
      }
    } catch (err) {
      console.warn('Erro ao checar autorização no Supabase:', err);
    }
  }

  // Sem Supabase configurado, não há como validar a lista com segurança
  return false;
};

// Listar todos os convidados autorizados (painel admin)
export const getAuthorizedGuests = async (): Promise<AuthorizedGuest[]> => {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('convidados_autorizados')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data;
    } catch (err) {
      console.warn('Erro ao carregar convidados autorizados:', err);
    }
  }
  return [];
};

// Adicionar um novo número autorizado (painel admin)
export const addAuthorizedGuest = async (
  rawPhone: string,
  nomeFamilia?: string
): Promise<{ success: boolean; error?: string }> => {
  const normalized = normalizePhone(rawPhone);
  if (normalized.length < 10 || normalized.length > 11) {
    return { success: false, error: 'Número de celular inválido.' };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('convidados_autorizados').insert({
        celular: normalized,
        nome_familia: nomeFamilia?.trim() || null
      });
      if (error) {
        if (error.code === '23505') {
          return { success: false, error: 'Este número já está na lista de autorizados.' };
        }
        throw error;
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Erro ao adicionar número autorizado.' };
    }
  }

  return { success: false, error: 'Supabase não configurado.' };
};

// Remover um número autorizado (painel admin)
export const deleteAuthorizedGuest = async (id: string): Promise<boolean> => {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('convidados_autorizados').delete().eq('id', id);
      return true;
    } catch (err) {
      console.error('Erro ao remover convidado autorizado:', err);
      return false;
    }
  }
  return false;
};

// Envio de nova confirmação de presença (RSVP)
export const submitRSVP = async (
  formData: {
    responsavel_nome: string;
    celular: string;
    convidados: string[];
    presente_id?: string | null;
    presente_nome?: string | null;
    observacoes?: string | null;
  }
): Promise<{ success: boolean; error?: string; record?: RSVPRecord }> => {
  const normalizedPhone = normalizePhone(formData.celular);

  // Validação estrita
  if (!formData.responsavel_nome.trim()) {
    return { success: false, error: 'O nome do responsável é obrigatório.' };
  }

  if (normalizedPhone.length < 10 || normalizedPhone.length > 11) {
    return { success: false, error: 'Por favor, insira um número de celular válido com DDD.' };
  }

  // Sanitização e checagem de convidados (mínimo 1, máximo 5)
  const validGuests = formData.convidados
    .map((name) => name.trim())
    .filter((name) => name.length > 0);

  if (validGuests.length === 0) {
    return { success: false, error: 'Informe ao menos um convidado para a confirmação.' };
  }

  if (validGuests.length > 5) {
    return { success: false, error: 'O limite máximo é de 5 pessoas por família.' };
  }

  // Checagem se o número está autorizado a se cadastrar
  const isAuthorized = await checkAuthorizedPhone(normalizedPhone);
  if (!isAuthorized) {
    return {
      success: false,
      error: 'Este número de celular não está na lista de convidados. Entre em contato com a organização caso acredite que isso seja um engano.'
    };
  }

  // Checagem de duplicidade no momento do envio
  const check = await checkDuplicatePhone(normalizedPhone);
  if (check.exists && check.record) {
    const totalCount = check.record.convidados?.length || 1;
    return {
      success: false,
      error: `Este número já confirmou presença para ${check.record.responsavel_nome} com ${totalCount} convidado(s). Caso precise alterar, entre em contato com a organização.`
    };
  }

  const newRecord: RSVPRecord = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `rsvp-${Date.now()}`,
    responsavel_nome: formData.responsavel_nome.trim(),
    celular: normalizedPhone,
    convidados: validGuests,
    presente_id: formData.presente_id || null,
    presente_nome: formData.presente_nome || null,
    observacoes: formData.observacoes?.trim() || null,
    created_at: new Date().toISOString()
  };

  // Salva no Supabase se configurado
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('rsvps')
        .insert({
          id: newRecord.id,
          responsavel_nome: newRecord.responsavel_nome,
          celular: newRecord.celular,
          convidados: newRecord.convidados,
          presente_id: newRecord.presente_id,
          presente_nome: newRecord.presente_nome,
          observacoes: newRecord.observacoes,
          created_at: newRecord.created_at
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          return {
            success: false,
            error: 'Este número de celular já possui uma confirmação registrada.'
          };
        }
        throw error;
      }

      // Marcar presente se houver
      if (formData.presente_id) {
        await supabase
          .from('gifts')
          .update({ reservado_por_celular: normalizedPhone })
          .eq('id', formData.presente_id);
      }

      return { success: true, record: data || newRecord };
    } catch (err: any) {
      console.error('Erro ao salvar no Supabase:', err);
      // Se falhar a conexão, salva também localmente como segurança
    }
  }

  // Salvar no storage local
  const current = getLocalRSVPs();
  saveLocalRSVPs([newRecord, ...current]);

  // Atualizar presente local se houver
  if (formData.presente_id) {
    const gifts = getLocalGifts();
    const updatedGifts = gifts.map((g) =>
      g.id === formData.presente_id ? { ...g, reservado_por_celular: normalizedPhone } : g
    );
    saveLocalGifts(updatedGifts);
  }

  return { success: true, record: newRecord };
};

// Obter todas as confirmações para o painel admin
export const getRSVPs = async (): Promise<RSVPRecord[]> => {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('rsvps')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data.map((item) => ({
          ...item,
          convidados: Array.isArray(item.convidados) ? item.convidados : []
        }));
      }
    } catch (err) {
      console.warn('Erro ao carregar RSVPs do Supabase, usando local:', err);
    }
  }

  return getLocalRSVPs();
};

// Atualizar manualmente um RSVP existente (painel admin)
export const updateRSVP = async (
  id: string,
  updates: Partial<RSVPRecord>
): Promise<{ success: boolean; error?: string }> => {
  if (updates.convidados && updates.convidados.length > 5) {
    return { success: false, error: 'O número de convidados não pode exceder 5.' };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('rsvps').update(updates).eq('id', id);
      if (error) throw error;
    } catch (err: any) {
      return { success: false, error: err.message || 'Falha ao atualizar no Supabase.' };
    }
  }

  const current = getLocalRSVPs();
  const index = current.findIndex((r) => r.id === id);
  if (index !== -1) {
    current[index] = { ...current[index], ...updates };
    saveLocalRSVPs(current);
  }

  return { success: true };
};

// Excluir confirmação (libera o telefone para nova confirmação)
export const deleteRSVP = async (id: string, celular?: string): Promise<boolean> => {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('rsvps').delete().eq('id', id);
      if (celular) {
        await supabase
          .from('gifts')
          .update({ reservado_por_celular: null })
          .eq('reservado_por_celular', celular);
      }
    } catch (err) {
      console.error('Erro ao excluir no Supabase:', err);
    }
  }

  const current = getLocalRSVPs();
  const updated = current.filter((r) => r.id !== id);
  saveLocalRSVPs(updated);

  if (celular) {
    const gifts = getLocalGifts();
    const updatedGifts = gifts.map((g) =>
      g.reservado_por_celular === celular ? { ...g, reservado_por_celular: null } : g
    );
    saveLocalGifts(updatedGifts);
  }

  return true;
};

// Obter presentes
export const getGifts = async (): Promise<GiftItem[]> => {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('gifts')
        .select('*')
        .order('titulo', { ascending: true });

      if (!error && data) {
        return data;
      }
    } catch (err) {
      console.warn('Erro ao carregar presentes do Supabase:', err);
    }
  }

  return getLocalGifts();
};

export const addGift = async (item: { titulo: string; categoria: string }): Promise<GiftItem> => {
  const newGift: GiftItem = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `gift-${Date.now()}`,
    titulo: item.titulo.trim(),
    categoria: item.categoria.trim() || 'Geral',
    created_at: new Date().toISOString()
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('gifts').insert(newGift).select().single();
      if (!error && data) return data;
    } catch (err) {
      console.warn('Erro ao adicionar presente no Supabase:', err);
    }
  }

  const gifts = getLocalGifts();
  const updated = [...gifts, newGift];
  saveLocalGifts(updated);
  return newGift;
};

export const deleteGift = async (id: string): Promise<boolean> => {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('gifts').delete().eq('id', id);
    } catch (err) {
      console.error('Erro ao deletar presente no Supabase:', err);
    }
  }

  const gifts = getLocalGifts();
  saveLocalGifts(gifts.filter((g) => g.id !== id));
  return true;
};

// Exportar CSV
export const exportRSVPsToCSV = (rsvps: RSVPRecord[]): void => {
  const headers = [
    'Responsável',
    'Celular',
    'Total Pessoas',
    'Lista de Convidados',
    'Presente Selecionado',
    'Observações',
    'Data de Confirmação'
  ];

  const rows = rsvps.map((r) => [
    `"${r.responsavel_nome.replace(/"/g, '""')}"`,
    `"${formatPhone(r.celular)}"`,
    r.convidados.length,
    `"${r.convidados.join('; ').replace(/"/g, '""')}"`,
    `"${(r.presente_nome || 'Nenhum informado').replace(/"/g, '""')}"`,
    `"${(r.observacoes || '').replace(/"/g, '""')}"`,
    `"${new Date(r.created_at).toLocaleString('pt-BR')}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `confirmacoes_15_anos_pietra_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
