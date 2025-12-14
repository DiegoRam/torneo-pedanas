/**
 * Types and Data Models for Torneo de Tiro App
 * 
 * This file contains all TypeScript interfaces, types, and constants
 * for the shooting tournament management application.
 */

// =============================================================================
// AUXILIARY TYPES
// =============================================================================

/**
 * Tournament categories based on firearm caliber
 * - light: .22 LR caliber pistols
 * - heavy: .380 ACP to .45 ACP caliber pistols
 */
export type Categoria = 'light' | 'heavy';

/**
 * Tournament stages
 * - 'prueba': Practice stage (does NOT count for classification)
 * - 1-4: Official stages that count for scoring
 */
export type Etapa = 'prueba' | 1 | 2 | 3 | 4;

/**
 * Official stages only (excludes practice)
 */
export type EtapaOficial = 1 | 2 | 3 | 4;

// =============================================================================
// STAGE INFORMATION
// =============================================================================

/**
 * Metadata for each tournament stage
 */
export interface EtapaInfo {
  /** Stage identifier */
  id: Etapa;
  /** Distance to target in meters */
  distancia: number;
  /** Display name for the stage */
  nombre: string;
  /** Whether this stage counts for classification */
  puntua: boolean;
}

/**
 * Complete information for all tournament stages
 * - Practice stage: 10 meters, does not score
 * - Stages 1-2: 10 meters, official scoring
 * - Stages 3-4: 15 meters, official scoring
 */
export const ETAPAS_INFO: Record<Etapa, EtapaInfo> = {
  'prueba': {
    id: 'prueba',
    distancia: 10,
    nombre: 'Prueba',
    puntua: false,
  },
  1: {
    id: 1,
    distancia: 10,
    nombre: 'Etapa 1',
    puntua: true,
  },
  2: {
    id: 2,
    distancia: 10,
    nombre: 'Etapa 2',
    puntua: true,
  },
  3: {
    id: 3,
    distancia: 15,
    nombre: 'Etapa 3',
    puntua: true,
  },
  4: {
    id: 4,
    distancia: 15,
    nombre: 'Etapa 4',
    puntua: true,
  },
} as const;

/**
 * Array of all stages in order
 */
export const ETAPAS_ORDEN: readonly Etapa[] = ['prueba', 1, 2, 3, 4] as const;

/**
 * Array of official stages only (stages that count for scoring)
 */
export const ETAPAS_OFICIALES: readonly EtapaOficial[] = [1, 2, 3, 4] as const;

// =============================================================================
// SCORING CONSTANTS
// =============================================================================

/**
 * Scoring system constants
 */
export const PUNTUACION_CONFIG = {
  /** Number of shots per stage */
  DISPAROS_POR_ETAPA: 5,
  /** Minimum points per shot */
  PUNTOS_MIN: 0,
  /** Maximum points per shot */
  PUNTOS_MAX: 10,
  /** Maximum points per stage (5 shots x 10 points) */
  MAX_POR_ETAPA: 50,
  /** Maximum total points (4 official stages x 50 points) */
  MAX_TOTAL: 200,
  /** Number of official stages */
  ETAPAS_OFICIALES_COUNT: 4,
} as const;

// =============================================================================
// MAIN INTERFACES
// =============================================================================

/**
 * Participant in the tournament
 */
export interface Participante {
  /** Unique identifier (UUID) */
  id: string;
  /** Full name of the participant */
  nombre: string;
  /** National ID document (unique across all participants) */
  dni: string;
  /** Tournament category */
  categoria: Categoria;
  /** Club or institution (optional) */
  club?: string;
  /** Phone number (optional) */
  telefono?: string;
  /** Email address (optional) */
  email?: string;
  /** Registration date (ISO string format) */
  fechaRegistro: string;
}

/**
 * Tuple type for the 5 shots in a stage
 * Each value must be between 0-10
 */
export type Disparos = [number, number, number, number, number];

/**
 * Score record for a participant in a specific stage
 */
export interface Puntuacion {
  /** Unique identifier (UUID) */
  id: string;
  /** Reference to the participant */
  participanteId: string;
  /** Stage this score belongs to */
  etapa: Etapa;
  /** Array of 5 shot scores (0-10 each) */
  disparos: Disparos;
  /** Number of center hits (X) - used for tiebreakers */
  cantidadX: number;
  /** Sum of all 5 shots (max 50) */
  subtotal: number;
  /** Date when this score was recorded (ISO string format) */
  fechaCarga: string;
}

/**
 * Scores breakdown by stage for classification display
 */
export interface PuntuacionesPorEtapa {
  /** Practice stage score (reference only, not counted in total) */
  prueba: number | null;
  /** Stage 1 score */
  etapa1: number | null;
  /** Stage 2 score */
  etapa2: number | null;
  /** Stage 3 score */
  etapa3: number | null;
  /** Stage 4 score */
  etapa4: number | null;
}

/**
 * X (center hits) breakdown by stage for classification display
 */
export interface XPorEtapa {
  /** Practice stage X count (reference only) */
  prueba: number | null;
  /** Stage 1 X count */
  etapa1: number | null;
  /** Stage 2 X count */
  etapa2: number | null;
  /** Stage 3 X count */
  etapa3: number | null;
  /** Stage 4 X count */
  etapa4: number | null;
}

/**
 * Classification/ranking entry for a participant
 */
export interface Clasificacion {
  /** Ranking position (1-based) */
  posicion: number;
  /** Reference to the participant */
  participanteId: string;
  /** Participant's name (denormalized for display) */
  nombre: string;
  /** Participant's category */
  categoria: Categoria;
  /** 
   * Total score from official stages only (1-4)
   * Maximum: 200 points (4 stages x 50 points)
   */
  puntuacionTotal: number;
  /** 
   * Practice stage score (for reference only, not in total)
   * null if practice not completed
   */
  puntuacionPrueba: number | null;
  /** 
   * Total X (center hits) from official stages only (1-4)
   * Used for tiebreaking when scores are equal
   */
  totalX: number;
  /** 
   * X count from practice stage (for reference only)
   * null if practice not completed
   */
  xPrueba: number | null;
  /** 
   * Number of official stages completed (0-4)
   * Only counts stages 1-4, not practice
   */
  etapasCompletadas: number;
  /** Detailed scores by stage */
  puntuacionesPorEtapa: PuntuacionesPorEtapa;
  /** Detailed X counts by stage */
  xPorEtapa: XPorEtapa;
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

/**
 * Type for creating a new participant (without auto-generated fields)
 */
export type NuevoParticipante = Omit<Participante, 'id' | 'fechaRegistro'>;

/**
 * Type for updating a participant (all fields optional except id)
 */
export type ActualizarParticipante = Partial<Omit<Participante, 'id'>> & { id: string };

/**
 * Type for creating a new score (without auto-generated fields)
 */
export type NuevaPuntuacion = Omit<Puntuacion, 'id' | 'fechaCarga' | 'subtotal'>;

/**
 * Type for updating a score (all fields optional except id)
 */
export type ActualizarPuntuacion = Partial<Omit<Puntuacion, 'id'>> & { id: string };

/**
 * Validation result type
 */
export interface ValidationResult {
  /** Whether validation passed */
  valid: boolean;
  /** Array of error messages (empty if valid) */
  errors: string[];
}

/**
 * Podium entry (top 3 in a category)
 */
export interface PodioEntry extends Clasificacion {
  /** Medal type for display */
  medalla: 'oro' | 'plata' | 'bronce';
}

/**
 * Tournament statistics
 */
export interface EstadisticasTorneo {
  /** Total number of participants */
  totalParticipantes: number;
  /** Participants in Light category */
  participantesLight: number;
  /** Participants in Heavy category */
  participantesHeavy: number;
  /** Total scores recorded */
  totalPuntuaciones: number;
  /** Participants who completed all 4 official stages */
  participantesCompletos: number;
  /** Total scores expected (participants * 5 stages) */
  puntuacionesEsperadas: number;
  /** Participants with pending scores (less than 5 stages) */
  participantesConPendientes: number;
}

// =============================================================================
// CATEGORY DISPLAY INFO
// =============================================================================

/**
 * Display information for categories
 */
export interface CategoriaInfo {
  /** Category identifier */
  id: Categoria;
  /** Display name */
  nombre: string;
  /** Description of allowed calibers */
  calibres: string;
  /** CSS color class */
  colorClass: string;
}

/**
 * Category display information
 */
export const CATEGORIAS_INFO: Record<Categoria, CategoriaInfo> = {
  light: {
    id: 'light',
    nombre: 'Light',
    calibres: '.22 LR',
    colorClass: 'bg-light text-white',
  },
  heavy: {
    id: 'heavy',
    nombre: 'Heavy',
    calibres: '.380 ACP - .45 ACP',
    colorClass: 'bg-heavy text-white',
  },
} as const;

/**
 * Array of all categories
 */
export const CATEGORIAS: readonly Categoria[] = ['light', 'heavy'] as const;
