import logging
import pandas as pd
import numpy as np

logger = logging.getLogger(__name__)

def load_books(csv_path: str) -> tuple[pd.DataFrame | None, str | None]:
    """
    Loads book dataset from csv_path, prepares the large_thumbnail column,
    and returns (DataFrame, None) on success, or (None, error_message) on failure.
    """
    try:
        df = pd.read_csv(csv_path)
        # Ensure robust string concatenation even if some thumbnails are NaN/missing
        df["large_thumbnail"] = df["thumbnail"].fillna("") + "&fife=w800"
        df["large_thumbnail"] = np.where(
            df["thumbnail"].isna() | (df["thumbnail"] == ""),
            "cover_not_found.jpg",
            df["large_thumbnail"],
        )
        logger.info(f"Loaded book data: {len(df)} entries.")
        return df, None
    except FileNotFoundError:
        msg = f"Data file '{csv_path}' was not found. Recommendations will be unavailable."
        logger.error(msg)
        return None, msg
    except Exception as e:
        msg = f"Failed to load book data: {e}"
        logger.error(msg)
        return None, msg
