-- Shared full-text search analyzer for BM25 search indexes
DEFINE ANALYZER IF NOT EXISTS search_en
  TOKENIZERS blank, class
  FILTERS lowercase, ascii;
