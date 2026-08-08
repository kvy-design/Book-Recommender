import unittest
import os
import pandas as pd
from data.loader import load_books

class TestLoader(unittest.TestCase):
    def test_load_books_file_not_found(self):
        res, err = load_books("non_existent_file.csv")
        self.assertIsNone(res)
        self.assertIsNotNone(err)
        self.assertIn("was not found", err)

    def test_load_books_success(self):
        temp_csv = "temp_test_books.csv"
        df = pd.DataFrame({
            "isbn13": [12345],
            "title": ["Test Book"],
            "thumbnail": ["http://example.com/cover.jpg"]
        })
        df.to_csv(temp_csv, index=False)
        try:
            res, err = load_books(temp_csv)
            self.assertIsNone(err)
            self.assertIsNotNone(res)
            self.assertEqual(len(res), 1)
            self.assertEqual(res.iloc[0]["large_thumbnail"], "http://example.com/cover.jpg&fife=w800")
        finally:
            if os.path.exists(temp_csv):
                os.remove(temp_csv)

    def test_load_books_missing_thumbnail(self):
        temp_csv = "temp_test_books_missing.csv"
        df = pd.DataFrame({
            "isbn13": [12345],
            "title": ["Test Book"],
            "thumbnail": [None]
        })
        df.to_csv(temp_csv, index=False)
        try:
            res, err = load_books(temp_csv)
            self.assertIsNone(err)
            self.assertIsNotNone(res)
            self.assertEqual(res.iloc[0]["large_thumbnail"], "cover_not_found.jpg")
        finally:
            if os.path.exists(temp_csv):
                os.remove(temp_csv)

if __name__ == "__main__":
    unittest.main()
