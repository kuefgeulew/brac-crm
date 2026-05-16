export interface RIAQuery {
  id: string;
  query_text: string;
  response_text?: string;
  citation_source?: string;
  citation_ref?: string;
  queried_by?: string;
  queried_at: string;
}

export interface DocumentItem {
  id: string | number;
  title: string;
  category: string;
  description: string;
  reference_number?: string;
  circular_number?: string;
}

export interface RIACitation {
  source: string;
  ref: string;
  confidence: number;
}

export interface RIAResponse {
  answer: string;
  citation?: RIACitation;
  /** Raw 0–1 confidence from embeddings (included even without citation pill) */
  confidenceNorm?: number;
}
