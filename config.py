"""
Application-wide constants and configurable paths.
Edit this file to adjust model names, file paths, or search behaviour
without touching any business logic.
"""

# ── HuggingFace embedding model ───────────────────────────────────────────────
EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"

# ── Data files ────────────────────────────────────────────────────────────────
BOOKS_CSV: str = "books_with_emotions.csv"
TAGGED_TEXT: str = "tagged_description.txt"

# ── Chroma vector store ───────────────────────────────────────────────────────
CHROMA_DIR: str = "books"
CHROMA_SQLITE: str = "books/chroma.sqlite3"

# ── Search ────────────────────────────────────────────────────────────────────
INITIAL_TOP_K: int = 300   # candidates retrieved from Chroma per query

# ── Pagination ────────────────────────────────────────────────────────────────
PAGE_SIZE: int = 16        # books displayed per page (4 × 4 grid)
