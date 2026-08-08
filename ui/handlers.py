import logging
import gradio as gr
import config
import recommender

logger = logging.getLogger(__name__)

def make_handlers(db, books_df):
    """
    Returns (search_books, go_next, go_prev) handlers that capture the
    loaded database and books dataframe.
    """
    def search_books(query, category, tone):
        try:
            df = recommender.semantic_search(db, books_df, query, config.INITIAL_TOP_K)
            df = recommender.apply_filters(df, category, tone)
        except ValueError as e:
            raise gr.Error(str(e))
        except Exception as e:
            logger.error(f"Unexpected error in search_books: {e}", exc_info=True)
            raise gr.Error("An unexpected error occurred. Please try again.")

        if df.empty:
            raise gr.Error(
                "No books matched your filters. Try broadening your genre or emotion selection."
            )

        all_results = recommender.format_results(df)
        if not all_results:
            raise gr.Error("Results were found but could not be displayed. Please try again.")

        total = len(all_results)
        total_pages = max(1, (total + config.PAGE_SIZE - 1) // config.PAGE_SIZE)
        page_idx = 0
        page_items = recommender.get_page(all_results, page_idx)
        label = recommender.make_page_label(page_idx, total)

        return (
            page_items,
            all_results,
            page_idx,
            label,
            gr.update(interactive=False),
            gr.update(interactive=(total_pages > 1)),
        )

    def go_next(all_results, page_idx):
        total = len(all_results)
        total_pages = max(1, (total + config.PAGE_SIZE - 1) // config.PAGE_SIZE)
        new_idx = min(page_idx + 1, total_pages - 1)

        page_items = recommender.get_page(all_results, new_idx)
        label = recommender.make_page_label(new_idx, total)

        return (
            page_items,
            new_idx,
            label,
            gr.update(interactive=(new_idx > 0)),
            gr.update(interactive=(new_idx < total_pages - 1)),
        )

    def go_prev(all_results, page_idx):
        total = len(all_results)
        total_pages = max(1, (total + config.PAGE_SIZE - 1) // config.PAGE_SIZE)
        new_idx = max(page_idx - 1, 0)

        page_items = recommender.get_page(all_results, new_idx)
        label = recommender.make_page_label(new_idx, total)

        return (
            page_items,
            new_idx,
            label,
            gr.update(interactive=(new_idx > 0)),
            gr.update(interactive=(new_idx < total_pages - 1)),
        )

    return search_books, go_next, go_prev
