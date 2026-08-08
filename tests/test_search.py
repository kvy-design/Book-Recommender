import unittest
import pandas as pd
from recommender.search import semantic_search

class MockDocument:
    def __init__(self, page_content):
        self.page_content = page_content

class MockDB:
    def __init__(self, return_docs):
        self.return_docs = return_docs
        self.last_query = None
        self.last_k = None

    def similarity_search_with_score(self, query, k):
        self.last_query = query
        self.last_k = k
        return [(doc, 0.5) for doc in self.return_docs]

class TestSearch(unittest.TestCase):
    def setUp(self):
        self.books_df = pd.DataFrame({
            "isbn13": [1234567890123, 9876543210987, 1111111111111],
            "title": ["Book One", "Book Two", "Book Three"]
        })

    def test_search_validation_db_none(self):
        with self.assertRaises(ValueError) as ctx:
            semantic_search(None, self.books_df, "fantasy adventure")
        self.assertIn("search index is unavailable", str(ctx.exception))

    def test_search_validation_df_none(self):
        db = MockDB([])
        with self.assertRaises(ValueError) as ctx:
            semantic_search(db, None, "fantasy adventure")
        self.assertIn("Book data is unavailable", str(ctx.exception))

    def test_search_validation_query_empty(self):
        db = MockDB([])
        with self.assertRaises(ValueError) as ctx:
            semantic_search(db, self.books_df, "   ")
        self.assertIn("enter a description to search", str(ctx.exception))

    def test_search_validation_query_too_short(self):
        db = MockDB([])
        with self.assertRaises(ValueError) as ctx:
            semantic_search(db, self.books_df, "ab")
        self.assertIn("description is too short", str(ctx.exception))

    def test_search_success(self):
        # The document page_content splits on spaces, first word is ISBN
        docs = [
            MockDocument("1234567890123 some description"),
            MockDocument("9876543210987 other description"),
            MockDocument("invalid_isbn not_a_number"),  # should be skipped
        ]
        db = MockDB(docs)

        res = semantic_search(db, self.books_df, "a query with length > 3", top_k=5)
        self.assertEqual(db.last_query, "a query with length > 3")
        self.assertEqual(db.last_k, 5)

        # Output should be DataFrame containing the two successfully matched books in order
        self.assertEqual(len(res), 2)
        self.assertEqual(list(res["isbn13"]), [1234567890123, 9876543210987])
        self.assertEqual(list(res["title"]), ["Book One", "Book Two"])

    def test_search_no_results(self):
        db = MockDB([])
        with self.assertRaises(ValueError) as ctx:
            semantic_search(db, self.books_df, "valid query")
        self.assertIn("No matching books were found", str(ctx.exception))

if __name__ == "__main__":
    unittest.main()
