from config import PAGE_SIZE

def make_page_label(page_idx: int, total_results: int) -> str:
    """Return a human-readable page indicator string."""
    if total_results == 0:
        return "No results found."
    total_pages = max(1, (total_results + PAGE_SIZE - 1) // PAGE_SIZE)
    start = page_idx * PAGE_SIZE + 1
    end = min((page_idx + 1) * PAGE_SIZE, total_results)
    if total_pages == 1:
        return f"Showing all {total_results} result{'s' if total_results != 1 else ''}"
    return (
        f"**Page {page_idx + 1} of {total_pages}**"
        f"  &nbsp;·&nbsp;  "
        f"showing {start}–{end} of {total_results} results"
    )

def get_page(all_results: list, page_idx: int) -> list:
    """Returns the slice of results corresponding to the given page index."""
    start = page_idx * PAGE_SIZE
    return all_results[start : start + PAGE_SIZE]
