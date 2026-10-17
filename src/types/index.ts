export interface RSVPRecord {
  id: string;
  responsavel_nome: string;
  celular: string; // normalizado (somente dígitos, ex: 11987654321)
  convidados: string[]; // lista com 1 até 5 nomes
  presente_id?: string | null;
  presente_nome?: string | null;
  observacoes?: string | null;
  created_at: string;
}

export interface GiftItem {
  id: string;
  titulo: string;
  categoria: string;
  descricao?: string;
  reservado_por_celular?: string | null;
  created_at: string;
}

export interface EventSettings {
  id: string;
  debutante_nome: string;
  subtitulo: string;
  data_evento: string; // ISO 8601 ex: 2026-11-15T20:00:00
  local_nome: string;
  endereco: string;
  cidade_estado: string;
  google_maps_embed: string;
  google_maps_link: string;
  google_drive_url: string;
  dress_code: string;
  dress_code_descricao: string;
  horario_chegada: string;
  whatsapp_organizador: string;
  nome_organizador: string;
  hero_image_url?: string | null;
  about_image_url?: string | null;
}

export interface AuthorizedGuest {
  id: string;
  celular: string; // normalizado (somente dígitos)
  nome_familia?: string | null;
  created_at: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  titulo?: string | null;
  subtitulo?: string | null;
  ordem: number;
  created_at: string;
}
