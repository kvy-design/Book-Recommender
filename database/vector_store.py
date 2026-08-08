import os
import logging
from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import CharacterTextSplitter
from langchain_chroma import Chroma

logger = logging.getLogger(__name__)

def load_or_build(
    embeddings,
    chroma_dir: str,
    sqlite_file: str,
    source_text: str,
) -> tuple[Chroma | None, list[str]]:
    """
    Loads an existing Chroma database if available. Otherwise, builds a new one
    from the source_text file.
    Returns (Chroma_instance, list_of_errors_or_warnings).
    """
    errors = []
    db_books = None

    if embeddings is None:
        msg = "Skipping Chroma database initialisation because the embedding model failed to load."
        logger.warning(msg)
        errors.append(msg)
        return None, errors

    # Try loading existing Chroma database
    if os.path.exists(chroma_dir) and os.path.exists(sqlite_file):
        try:
            logger.info(f"Loading existing Chroma database from '{chroma_dir}'...")
            db_books = Chroma(
                persist_directory=chroma_dir,
                embedding_function=embeddings,
            )
            logger.info("Chroma database loaded successfully.")
            return db_books, errors
        except Exception as e:
            msg = f"Failed to load existing Chroma database: {e}. Attempting to rebuild..."
            logger.error(msg)
            errors.append(msg)

    # Rebuild if not loaded or failed
    if db_books is None:
        try:
            logger.info(f"Building Chroma database from '{source_text}'...")
            raw_documents = TextLoader(
                source_text,
                encoding="utf-8",
            ).load()

            text_splitter = CharacterTextSplitter(
                separator="\n",
                chunk_size=1000,
                chunk_overlap=0,
            )

            documents = text_splitter.split_documents(raw_documents)

            db_books = Chroma.from_documents(
                documents=documents,
                embedding=embeddings,
                persist_directory=chroma_dir,
            )
            logger.info("Chroma database built and saved successfully.")
        except FileNotFoundError:
            msg = f"Source text '{source_text}' was not found. Semantic search will be unavailable."
            logger.error(msg)
            errors.append(msg)
        except Exception as e:
            msg = f"Failed to build Chroma database: {e}. Semantic search will be unavailable."
            logger.error(msg)
            errors.append(msg)

    return db_books, errors
