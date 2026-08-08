import unittest
import pandas as pd
from recommender.formatter import format_results

class TestFormatter(unittest.TestCase):
    def test_format_results_normal(self):
        df = pd.DataFrame([{
            "title": "A Great Book",
            "authors": "Jane Doe;John Smith",
            "description": "A very interesting book description. It has multiple sentences.",
            "large_thumbnail": "http://example.com/image.jpg"
        }])
        res = format_results(df)
        self.assertEqual(len(res), 1)
        thumbnail, caption = res[0]
        self.assertEqual(thumbnail, "http://example.com/image.jpg")
        self.assertIn("A Great Book", caption)
        self.assertIn("by Jane Doe and John Smith", caption)
        self.assertIn("A very interesting book description", caption)

    def test_format_results_author_counts(self):
        # 1 author
        df1 = pd.DataFrame([{"title": "B1", "authors": "AuthA", "description": "D1", "large_thumbnail": "t1.jpg"}])
        res1 = format_results(df1)
        self.assertIn("by AuthA", res1[0][1])

        # 2 authors
        df2 = pd.DataFrame([{"title": "B2", "authors": "AuthA;AuthB", "description": "D2", "large_thumbnail": "t2.jpg"}])
        res2 = format_results(df2)
        self.assertIn("by AuthA and AuthB", res2[0][1])

        # 3 authors
        df3 = pd.DataFrame([{"title": "B3", "authors": "AuthA;AuthB;AuthC", "description": "D3", "large_thumbnail": "t3.jpg"}])
        res3 = format_results(df3)
        self.assertIn("by AuthA, AuthB, and AuthC", res3[0][1])

    def test_format_results_missing_fields(self):
        # Empty DataFrame or missing keys
        df = pd.DataFrame([{
            "title": None,
            "authors": None,
            "description": None,
            "large_thumbnail": None
        }])
        res = format_results(df)
        self.assertEqual(len(res), 1)
        thumbnail, caption = res[0]
        self.assertEqual(thumbnail, "cover_not_found.jpg")
        self.assertIn("Unknown Title", caption)
        self.assertIn("by Unknown Author", caption)
        self.assertIn("No description available.", caption)

    def test_format_results_skips_malformed(self):
        # If an error happens during iteration (e.g. unexpected structure that causes row.get() to crash)
        # Note: We can simulate a row that triggers TypeError in row.get by using an object that behaves weirdly,
        # but to keep it simple, format_results catches all exceptions inside the loop. Let's make sure it handles
        # a row that is not dict-like if that happens.
        class MalformedRow:
            def iterrows(self):
                yield 0, None  # will crash on row.get()

        res = format_results(MalformedRow())
        self.assertEqual(res, [])

if __name__ == "__main__":
    unittest.main()
