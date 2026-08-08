import logging
import pandas as pd

logger = logging.getLogger(__name__)

def semantic_search(
    db,
    books_df: pd.DataFrame | None,
    query: str,
    top_k: int = 300,
) -> pd.DataFrame:
    """
    Validates query and performs semantic search on the Chroma database,
    returning a DataFrame of matched books in relevance order.
    Raises ValueError with a user-friendly error message on any validation
    or search failure.
    """
    if db is None:
        raise ValueError(
            "The search index is unavailable. Please check the startup logs and ensure "
            "'tagged_description.txt' exists and the embedding model can be loaded."
        )

    if books_df is None:
        raise ValueError(
            "Book data is unavailable. Please ensure 'books_with_emotions.csv' exists."
        )

    query = query.strip() if query else ""
    if not query:
        raise ValueError("Please enter a description to search for books.")
    if len(query) < 3:
        raise ValueError("Your description is too short. Please enter at least 3 characters.")

    try:
        recs = db.similarity_search_with_score(query, k=top_k)
    except Exception as e:
        logger.error(f"Chroma similarity search failed: {e}")
        raise ValueError(f"Search failed due to an internal error. Please try again. ({e})")

    books_list = []
    seen = set()
    for rec, _ in recs:
        try:
            isbn = int(rec.page_content.strip().split()[0])
            if isbn not in seen:
                seen.add(isbn)
                books_list.append(isbn)
        except (ValueError, IndexError):
            logger.warning(f"Skipping malformed record: {rec.page_content[:50]!r}")
            continue

    if not books_list:
        raise ValueError("No matching books were found. Try a different description.")

    try:
        book_recs = books_df.set_index("isbn13").loc[books_list].reset_index()
        return book_recs
    except KeyError as e:
        logger.error(f"ISBN lookup failed: {e}")
        raise ValueError("Some search results could not be matched to book data.")
