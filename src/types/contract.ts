// Tipo genérico para todos los bloques de contenido
export interface ContentBlock {
  id: string;
  type: string;
  data: Record<string, any>;
  metadata?: Record<string, any>;
  // Propiedades específicas para filtrado
  level?: number; // Para bloques de tipo 'heading' (1-6 para h1-h6)
  listType?: 'ordered' | 'unordered' | 'definition'; // Para bloques de tipo 'list'
}

// Tipos de bloques disponibles (para referencia)
export type BlockType = 
  | 'heading'
  | 'paragraph'
  | 'markdown'
  | 'image'
  | 'gallery'
  | 'video'
  | 'list'
  | 'specs'
  | 'cta'
  | 'accordion';

// Interfaz para estilos extraídos por componente
export interface CSSObject {
  [selector: string]: {
    [property: string]: string;
  };
}

export interface ExtractedStyles {
  [property: string]: string | CSSObject;
}

export interface ComponentStyles {
  [componentType: string]: {
    [elementId: string]: ExtractedStyles;
  };
}

// Interfaz principal del contrato de producto
export interface ProductContract {
  sku?: string;
  metadata?: {
    title?: string;
    description?: string;
    keywords?: string;
    author?: string;
    terms?: string;
    lastModified: string;
    version: string;
  };
  theme?: ThemeConfig;
  componentStyles?: ComponentStyles;
  content?: {
    blocks: ContentBlock[];
  };
}

// Configuración de tema
export interface ThemeConfig {
  designTokens: DesignTokens;
  customProperties?: Record<string, string>;
}

// Design tokens
export interface DesignTokens {
  colors: ColorTokens;
  typography: TypographyTokens;
  spacing: SpacingTokens;
  breakpoints: BreakpointTokens;
  shadows: ShadowTokens;
  borders: BorderTokens;
  animations: AnimationTokens;
  zIndex: ZIndexTokens;
  transitions: TransitionTokens;
}

// Tokens de color
export interface ColorTokens {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: {
    primary: string;
    secondary: string;
    disabled: string;
  };
  border: string;
  error: string;
  warning: string;
  success: string;
  info: string;
}

// Tokens de tipografía
export interface TypographyTokens {
  fontFamily: {
    primary: string;
    secondary: string;
    monospace: string;
  };
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
  };
  fontWeight: {
    light: number;
    normal: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  lineHeight: {
    tight: number;
    normal: number;
    relaxed: number;
  };
}

// Tokens de espaciado
export interface SpacingTokens {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
  '3xl': string;
  '4xl': string;
}

// Tokens de breakpoints
export interface BreakpointTokens {
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
}

// Tokens de sombras
export interface ShadowTokens {
  sm: string;
  md: string;
  lg: string;
  xl: string;
}

// Tokens de bordes
export interface BorderTokens {
  width: {
    thin: string;
    medium: string;
    thick: string;
  };
  radius: {
    none: string;
    sm: string;
    md: string;
    lg: string;
    full: string;
  };
}

// Tokens de animación
export interface AnimationTokens {
  duration: {
    fast: string;
    normal: string;
    slow: string;
    slower: string;
  };
  easing: {
    linear: string;
    easeIn: string;
    easeOut: string;
    easeInOut: string;
    bounce: string;
  };
  keyframes: {
    fadeIn: string;
    fadeOut: string;
    slideUp: string;
    slideDown: string;
    pulse: string;
  };
}

// Tokens de z-index
export interface ZIndexTokens {
  base: number;
  dropdown: number;
  sticky: number;
  fixed: number;
  modal: number;
  popover: number;
  tooltip: number;
  toast: number;
}

// Tokens de transición
export interface TransitionTokens {
  all: string;
  colors: string;
  opacity: string;
  shadow: string;
  transform: string;
  width: string;
  height: string;
}

// Respuesta de GraphQL
export interface ProductResponse {
  product: ProductContract | null;
  errors?: string[];
}

// Configuración de bloques para contratos
export interface BlockFilter {
  allowedTypes?: BlockType[]; // Tipos de bloques permitidos
  excludedTypes?: BlockType[]; // Tipos de bloques excluidos
  transformations?: BlockTransformation[]; // Transformaciones a aplicar
  // Configuraciones granulares para tipos específicos
  headingLevels?: number[]; // Niveles de heading permitidos (1-6 para h1-h6)
  imageIndices?: number[]; // Índices específicos de imágenes a mostrar (0-based)
  listTypes?: ('ordered' | 'unordered' | 'definition')[]; // Tipos de lista permitidos
}

export interface BlockTransformation {
  targetType: BlockType; // Tipo de bloque a transformar
  action: 'modify' | 'replace' | 'enhance'; // Acción a realizar
  config?: Record<string, any>; // Configuración específica
}

export interface ContractBlockConfig {
  filter: BlockFilter;
  priority?: BlockType[]; // Orden de prioridad de bloques
  grouping?: {
    enabled: boolean;
    maxPerGroup?: number;
    groupBy?: 'type' | 'content' | 'custom';
  };
}