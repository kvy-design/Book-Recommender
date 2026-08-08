import logging
from langchain_huggingface import HuggingFaceEmbeddings

logger = logging.getLogger(__name__)

def load_embeddings(model_name: str) -> tuple[HuggingFaceEmbeddings | None, str | None]:
    """
    Initialises and returns the HuggingFace embedding model.
    Returns (embeddings_model, None) on success, or (None, error_message) on failure.
    """
    try:
        embeddings = HuggingFaceEmbeddings(model_name=model_name)
        logger.info(f"HuggingFace embedding model '{model_name}' loaded.")
        return embeddings, None
    except Exception as e:
        msg = f"Failed to load HuggingFace embedding model: {e}"
        logger.error(msg)
        return None, msg
