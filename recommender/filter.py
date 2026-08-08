import logging
import pandas as pd

logger = logging.getLogger(__name__)

TONE_COLUMN_MAP = {
    "Happy": "joy",
    "Surprising": "surprise",
    "Sad": "sadness",
    "Angry": "anger",
    "Suspenseful": "surprise",
}

def apply_filters(
    df: pd.DataFrame,
    category: str | None = None,
    tone: str | None = None,
) -> pd.DataFrame:
    """
    Applies category (genre) and tone (emotion) filtering/sorting to a book DataFrame.
    """
    filtered_df = df.copy()

    if category and category != "All":
        filtered_df = filtered_df[filtered_df["simple_categories"] == category]

    if tone and tone in TONE_COLUMN_MAP:
        col = TONE_COLUMN_MAP[tone]
        if col in filtered_df.columns:
            filtered_df = filtered_df.sort_values(by=col, ascending=False)
        else:
            logger.warning(f"Tone column '{col}' not found in DataFrame columns.")

    return filtered_df
