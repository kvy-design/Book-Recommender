import unittest
from recommender.pagination import make_page_label, get_page
from config import PAGE_SIZE

class TestPagination(unittest.TestCase):
    def test_get_page(self):
        items = list(range(100))
        # Page 0 (0-15)
        self.assertEqual(get_page(items, 0), list(range(16)))
        # Page 1 (16-31)
        self.assertEqual(get_page(items, 1), list(range(16, 32)))
        # Last page (Page 6, 96-99)
        self.assertEqual(get_page(items, 6), list(range(96, 100)))
        # Out of bounds page
        self.assertEqual(get_page(items, 10), [])

    def test_make_page_label_empty(self):
        self.assertEqual(make_page_label(0, 0), "No results found.")

    def test_make_page_label_single_page_one_result(self):
        self.assertEqual(make_page_label(0, 1), "Showing all 1 result")

    def test_make_page_label_single_page_multiple_results(self):
        self.assertEqual(make_page_label(0, PAGE_SIZE), f"Showing all {PAGE_SIZE} results")

    def test_make_page_label_multiple_pages(self):
        total = PAGE_SIZE + 5
        label = make_page_label(0, total)
        self.assertIn("Page 1 of 2", label)
        self.assertIn(f"showing 1–{PAGE_SIZE} of {total} results", label)

        label_page_2 = make_page_label(1, total)
        self.assertIn("Page 2 of 2", label_page_2)
        self.assertIn(f"showing {PAGE_SIZE + 1}–{total} of {total} results", label_page_2)

if __name__ == "__main__":
    unittest.main()
