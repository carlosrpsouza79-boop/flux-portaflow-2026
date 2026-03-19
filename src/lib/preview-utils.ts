import { FilterState } from './types';

/**
 * Converte FilterState em query parameters para URL
 */
export function filtersToQueryParams(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  
  // Trim values before adding to URL to avoid whitespace-only parameters
  if (filters.estado?.trim()) params.set('estado', filters.estado);
  if (filters.cnl?.trim()) params.set('cnl', filters.cnl);
  if (filters.operadora?.trim()) params.set('operadora', filters.operadora);
  if (filters.periodoInicio?.trim()) params.set('periodoInicio', filters.periodoInicio);
  if (filters.periodoFim?.trim()) params.set('periodoFim', filters.periodoFim);
  
  return params;
}

/**
 * Valida se uma string de data está em formato válido (YYYY-MM-DD)
 */
function isValidDateFormat(dateStr: string): boolean {
  if (!dateStr) return true; // Empty is valid (will use default)
  
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateStr)) return false;
  
  // Check if it's a valid date
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

/**
 * Sanitiza um valor de query parameter removendo caracteres potencialmente perigosos
 */
function sanitizeQueryParam(value: string | null): string {
  if (!value) return '';
  
  // Remove apenas caracteres de controle, mas preserva espaços
  // Limita tamanho para prevenir abuso
  const sanitized = value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove control characters except tab, newline, carriage return
    .slice(0, 200); // Limit length to prevent abuse
  
  return sanitized;
}

/**
 * Parseia query parameters da URL em FilterState
 * Trata parâmetros inválidos com fallback para valores padrão
 */
export function parseFiltersFromUrl(searchParams: URLSearchParams): FilterState {
  const warnings: string[] = [];
  
  // Parse and sanitize each parameter
  const estado = sanitizeQueryParam(searchParams.get('estado'));
  const cnl = sanitizeQueryParam(searchParams.get('cnl'));
  const operadora = sanitizeQueryParam(searchParams.get('operadora'));
  const periodoInicio = sanitizeQueryParam(searchParams.get('periodoInicio'));
  const periodoFim = sanitizeQueryParam(searchParams.get('periodoFim'));
  
  // Validate date formats ONLY for date fields
  let validatedPeriodoInicio = periodoInicio;
  let validatedPeriodoFim = periodoFim;
  
  if (periodoInicio && !isValidDateFormat(periodoInicio)) {
    warnings.push(`Invalid periodoInicio format: "${periodoInicio}". Using default value.`);
    validatedPeriodoInicio = '';
  }
  
  if (periodoFim && !isValidDateFormat(periodoFim)) {
    warnings.push(`Invalid periodoFim format: "${periodoFim}". Using default value.`);
    validatedPeriodoFim = '';
  }
  
  // Log warnings if any invalid parameters were found
  if (warnings.length > 0) {
    console.warn('[Preview] Invalid query parameters detected:', warnings);
  }
  
  return {
    estado,
    cnl,
    operadora,
    periodoInicio: validatedPeriodoInicio,
    periodoFim: validatedPeriodoFim,
  };
}

/**
 * Constrói URL de preview com filtros
 * Trata erros de construção de URL com fallback
 */
export function buildPreviewUrl(
  environment: 'real' | 'project',
  filters: FilterState
): string {
  try {
    const path = environment === 'real' ? '/preview/real' : '/preview/projeto';
    const params = filtersToQueryParams(filters);
    const queryString = params.toString();
    
    const baseUrl = window.location.origin;
    const url = queryString ? `${baseUrl}${path}?${queryString}` : `${baseUrl}${path}`;
    
    // Validate URL construction
    new URL(url); // Will throw if invalid
    
    return url;
  } catch (error) {
    console.error('[Preview] Failed to build preview URL:', error);
    console.warn('[Preview] Falling back to URL without query parameters');
    
    // Fallback: return URL without query parameters
    const path = environment === 'real' ? '/preview/real' : '/preview/projeto';
    return `${window.location.origin}${path}`;
  }
}

/**
 * Copia texto para clipboard com fallback para navegadores antigos
 * Lança erro se ambos os métodos falham
 */
export async function copyToClipboard(text: string): Promise<void> {
  // Validate input
  if (!text || typeof text !== 'string') {
    const error = new Error('Invalid text provided to copyToClipboard');
    console.error('[Preview] Clipboard copy failed:', error);
    throw error;
  }
  
  // Tenta usar a Clipboard API moderna
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      console.debug('[Preview] URL copied to clipboard using Clipboard API');
      return;
    } catch (err) {
      console.warn('[Preview] Clipboard API failed, trying fallback method:', err);
    }
  } else {
    console.warn('[Preview] Clipboard API not available (insecure context or unsupported browser), using fallback');
  }
  
  // Fallback para navegadores antigos ou contextos inseguros
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-999999px';
  textArea.style.top = '-999999px';
  document.body.appendChild(textArea);
  
  try {
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    if (!successful) {
      throw new Error('execCommand copy returned false');
    }
    console.debug('[Preview] URL copied to clipboard using fallback method');
  } catch (err) {
    console.error('[Preview] Fallback clipboard method failed:', err);
    throw new Error('Failed to copy to clipboard. Please copy the URL manually from the address bar.');
  } finally {
    document.body.removeChild(textArea);
  }
}

/**
 * Verifica se a página atual está em modo preview
 */
export function isInPreviewMode(): boolean {
  return window.location.pathname.startsWith('/preview/');
}

/**
 * Limpa qualquer estado de preview persistido (se houver)
 * Esta função garante que o estado de preview não persiste após saída
 */
export function cleanupPreviewState(): void {
  console.debug('[Preview] Cleaning up preview state');
  
  // Remove qualquer item de localStorage relacionado ao preview
  // (atualmente não usamos localStorage para preview, mas esta função
  // está aqui para garantir que nenhum estado persista no futuro)
  try {
    const previewKeys = Object.keys(localStorage).filter(key => 
      key.startsWith('preview_') || key.includes('preview')
    );
    
    if (previewKeys.length > 0) {
      console.debug(`[Preview] Removing ${previewKeys.length} localStorage keys`);
      previewKeys.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (err) {
          console.warn(`[Preview] Failed to remove localStorage key: ${key}`, err);
        }
      });
    }
  } catch (err) {
    console.warn('[Preview] Failed to access localStorage during cleanup:', err);
  }
  
  // Remove qualquer sessionStorage relacionado ao preview
  try {
    const sessionPreviewKeys = Object.keys(sessionStorage).filter(key => 
      key.startsWith('preview_') || key.includes('preview')
    );
    
    if (sessionPreviewKeys.length > 0) {
      console.debug(`[Preview] Removing ${sessionPreviewKeys.length} sessionStorage keys`);
      sessionPreviewKeys.forEach(key => {
        try {
          sessionStorage.removeItem(key);
        } catch (err) {
          console.warn(`[Preview] Failed to remove sessionStorage key: ${key}`, err);
        }
      });
    }
  } catch (err) {
    console.warn('[Preview] Failed to access sessionStorage during cleanup:', err);
  }
}
