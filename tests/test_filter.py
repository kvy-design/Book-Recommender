import unittest
import pandas as pd
from recommender.filter import apply_filters

class TestFilter(unittest.TestCase):
    def setUp(self):
        self.data = pd.DataFrame({
            "isbn13": [1, 2, 3],
            "title": ["Book A", "Book B", "Book C"],
            "simple_categories": ["Fiction", "Biography", "Fiction"],
            "joy": [0.1, 0.9, 0.5],
            "surprise": [0.8, 0.2, 0.4]
        })

    def test_apply_filters_none(self):
        res = apply_filters(self.data)
        self.assertEqual(len(res), 3)
        self.assertEqual(list(res["isbn13"]), [1, 2, 3])

    def test_apply_filters_category(self):
        res = apply_filters(self.data, category="Fiction")
        self.assertEqual(len(res), 2)
        self.assertEqual(list(res["isbn13"]), [1, 3])

    def test_apply_filters_category_all(self):
        res = apply_filters(self.data, category="All")
        self.assertEqual(len(res), 3)

    def test_apply_filters_tone_happy(self):
        # Happy maps to "joy" descending
        res = apply_filters(self.data, tone="Happy")
        self.assertEqual(list(res["isbn13"]), [2, 3, 1])

    def test_apply_filters_tone_surprising(self):
        # Surprising maps to "surprise" descending
        res = apply_filters(self.data, tone="Surprising")
        self.assertEqual(list(res["isbn13"]), [1, 3, 2])

    def test_apply_filters_both(self):
        # Fiction category + Happy tone
        res = apply_filters(self.data, category="Fiction", tone="Happy")
        self.assertEqual(list(res["isbn13"]), [3, 1])

if __name__ == "__main__":
    unittest.main()
