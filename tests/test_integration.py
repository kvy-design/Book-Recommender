import unittest
import pandas as pd
import gradio as gr
from ui.handlers import make_handlers
from recommender.search import semantic_search
from recommender.filter import apply_filters
from recommender.formatter import format_results
from recommender.pagination import get_page, make_page_label
import config

class MockDocument:
    def __init__(self, page_content):
        self.page_content = page_content

class MockDB:
    def __init__(self, return_docs):
        self.return_docs = return_docs

    def similarity_search_with_score(self, query, k):
        return [(doc, 0.5) for doc in self.return_docs]

class TestIntegration(unittest.TestCase):
    def setUp(self):
        # Create a mock books dataframe with multiple genres and joy/surprise levels
        self.books_df = pd.DataFrame([
            {
                "isbn13": 1000000000001 + i,
                "title": f"Book {i}",
                "authors": f"Author {i}",
                "description": f"This is book description for index {i}.",
                "simple_categories": "Fiction" if i % 2 == 0 else "Biography",
                "large_thumbnail": f"thumb_{i}.jpg",
                "joy": 0.1 * i,
                "surprise": 1.0 - (0.05 * i)
            } for i in range(25) # 25 books total to test multiple pages
        ])

    def test_search_and_pagination_pipeline(self):
        # Mock DB returning all book ISBNs
        docs = [MockDocument(f"{1000000000001 + i} text description") for i in range(25)]
        db = MockDB(docs)

        # Build search handlers
        search_books, go_next, go_prev = make_handlers(db, self.books_df)

        # 1. Perform Search (no filters)
        gallery_items, all_results, page_idx, label, prev_btn, next_btn = search_books(
            query="test query search description",
            category="All",
            tone="All"
        )

        # Verify page 0 output (PAGE_SIZE = 16 items)
        self.assertEqual(len(gallery_items), config.PAGE_SIZE)
        self.assertEqual(len(all_results), 25)
        self.assertEqual(page_idx, 0)
        self.assertIn("Page 1 of 2", label)
        self.assertFalse(prev_btn.get("interactive", True))
        self.assertTrue(next_btn.get("interactive", False))

        # Check item structure: (thumbnail, caption)
        self.assertEqual(gallery_items[0][0], "thumb_0.jpg")
        self.assertIn("Book 0", gallery_items[0][1])

        # 2. Page Next
        gallery_items_n, page_idx_n, label_n, prev_btn_n, next_btn_n = go_next(
            all_results, page_idx
        )
        self.assertEqual(len(gallery_items_n), 9) # 25 - 16 = 9 remaining items
        self.assertEqual(page_idx_n, 1)
        self.assertIn("Page 2 of 2", label_n)
        self.assertTrue(prev_btn_n.get("interactive", False))
        self.assertFalse(next_btn_n.get("interactive", True))

        # 3. Page Previous
        gallery_items_p, page_idx_p, label_p, prev_btn_p, next_btn_p = go_prev(
            all_results, page_idx_n
        )
        self.assertEqual(len(gallery_items_p), config.PAGE_SIZE)
        self.assertEqual(page_idx_p, 0)
        self.assertIn("Page 1 of 2", label_p)
        self.assertFalse(prev_btn_p.get("interactive", True))
        self.assertTrue(next_btn_p.get("interactive", False))

    def test_search_with_filtering_pipeline(self):
        docs = [MockDocument(f"{1000000000001 + i} text description") for i in range(25)]
        db = MockDB(docs)

        search_books, _, _ = make_handlers(db, self.books_df)

        # Genre = Fiction (only even indices, 13 books total)
        # Tone = Happy (joy descending, so highest indices first)
        gallery_items, all_results, page_idx, label, prev_btn, next_btn = search_books(
            query="test query search description",
            category="Fiction",
            tone="Happy"
        )

        self.assertEqual(len(all_results), 13) # only even indices out of 25 (0, 2, ..., 24)
        # Total pages = 1 (13 <= 16 PAGE_SIZE)
        self.assertEqual(len(gallery_items), 13)
        self.assertIn("Showing all 13 results", label)
        self.assertFalse(prev_btn.get("interactive", True))
        self.assertFalse(next_btn.get("interactive", True))

        # Joy descending: highest even index is 24, next is 22, etc.
        self.assertIn("Book 24", gallery_items[0][1])
        self.assertIn("Book 22", gallery_items[1][1])

if __name__ == "__main__":
    unittest.main()
