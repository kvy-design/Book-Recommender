import logging
import gradio as gr
from dotenv import load_dotenv

import config
import data
import models
import database
import ui

# ── Logging Setup ─────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)

load_dotenv()

# ── Bootstrapping & Startup ───────────────────────────────────────────────────
STARTUP_ERRORS = []

# 1. Load book data CSV
books, loader_err = data.load_books(config.BOOKS_CSV)
if loader_err:
    STARTUP_ERRORS.append(loader_err)

# 2. Load HuggingFace Embeddings
embeddings, embed_err = models.load_embeddings(config.EMBEDDING_MODEL)
if embed_err:
    STARTUP_ERRORS.append(embed_err)

# 3. Load or Build Chroma database
db_books, db_errs = database.load_or_build(
    embeddings=embeddings,
    chroma_dir=config.CHROMA_DIR,
    sqlite_file=config.CHROMA_SQLITE,
    source_text=config.TAGGED_TEXT,
)
STARTUP_ERRORS.extend(db_errs)

# ── Event Handler Factories ───────────────────────────────────────────────────
search_books, go_next, go_prev = ui.make_handlers(db_books, books)

# ── UI Data Preparation ───────────────────────────────────────────────────────
if books is not None:
    try:
        categories = ["All"] + sorted(books["simple_categories"].dropna().unique())
    except Exception as e:
        logger.warning(f"Could not build categories list from dataset: {e}")
        categories = ["All"]
else:
    categories = ["All"]

tones = ["All", "Happy", "Surprising", "Sad", "Angry", "Suspenseful"]

# ── UI Layout & Definition ────────────────────────────────────────────────────
with gr.Blocks() as dashboard:

    gr.Markdown("# 📚 Book Recommendation System")
    gr.Markdown(
        "Describe the type of book you want, "
        "then optionally filter by genre and emotion."
    )

    if STARTUP_ERRORS:
        gr.Markdown(
            "### ⚠️ Startup Warnings\n"
            + "\n".join(f"- {err}" for err in STARTUP_ERRORS)
        )

    # --- Search controls ---
    with gr.Row():
        user_query = gr.Textbox(
            label="Book Description",
            placeholder="A fantasy adventure with dragons...",
            lines=2,
        )
        category_dropdown = gr.Dropdown(
            choices=categories,
            value="All",
            label="Genre",
        )
        tone_dropdown = gr.Dropdown(
            choices=tones,
            value="All",
            label="Emotion",
        )

    submit_button = gr.Button("🔍 Search", variant="primary")

    # --- Pagination state (internal) ---
    all_results_state = gr.State([])
    page_idx_state = gr.State(0)

    # --- Pagination controls ---
    with gr.Row():
        prev_button = gr.Button("← Previous", interactive=False, scale=1)
        page_label = gr.Markdown("", scale=3)
        next_button = gr.Button("Next →", interactive=False, scale=1)

    # --- Gallery ---
    output = gr.Gallery(
        label="Recommended Books",
        columns=4,
        rows=4,
        height="auto",
    )

    # --- Event wiring ---
    submit_button.click(
        fn=search_books,
        inputs=[user_query, category_dropdown, tone_dropdown],
        outputs=[output, all_results_state, page_idx_state, page_label, prev_button, next_button],
    )

    next_button.click(
        fn=go_next,
        inputs=[all_results_state, page_idx_state],
        outputs=[output, page_idx_state, page_label, prev_button, next_button],
    )

    prev_button.click(
        fn=go_prev,
        inputs=[all_results_state, page_idx_state],
        outputs=[output, page_idx_state, page_label, prev_button, next_button],
    )

if __name__ == "__main__":
    dashboard.launch(theme=gr.themes.Glass())