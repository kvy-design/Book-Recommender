import logging
import pandas as pd

logger = logging.getLogger(__name__)

def format_results(df: pd.DataFrame) -> list[tuple[str, str]]:
    """
    Convert a DataFrame of book rows into a flat list of (thumbnail, caption) tuples.
    Skips malformed rows without crashing.
    """
    results = []
    for _, row in df.iterrows():
        try:
            description = row.get("description", "")
            if pd.isna(description) or not description:
                description = "No description available."
            truncated_description = ".".join(description.split(".")[:30]) + "..."

            authors_raw = row.get("authors", "Unknown Author")
            if pd.isna(authors_raw):
                authors_raw = "Unknown Author"
            authors = str(authors_raw).split(";")
            if len(authors) == 2:
                authors_str = f"{authors[0]} and {authors[1]}"
            elif len(authors) > 2:
                authors_str = ", ".join(authors[:-1]) + f", and {authors[-1]}"
            else:
                authors_str = authors_raw

            title = row.get("title", "Unknown Title")
            if pd.isna(title):
                title = "Unknown Title"

            thumbnail = row.get("large_thumbnail", "cover_not_found.jpg")
            if pd.isna(thumbnail) or not thumbnail:
                thumbnail = "cover_not_found.jpg"

            caption = (
                f"{title}\n\n"
                f"by {authors_str}\n\n"
                f"{truncated_description}"
            )
            results.append((thumbnail, caption))

        except Exception as e:
            logger.warning(f"Skipping a result row due to error: {e}")
            continue

    return results
