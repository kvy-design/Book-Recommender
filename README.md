# AI-Powered Semantic Book Recommendation System

## Project Overview

Finding a good book to read can be frustrating. Most book websites use simple keyword search. For example, if you search for "a heartbreaking story about loss and grief", traditional search engines look for the exact words "heartbreaking" or "grief" in book titles or descriptions. If a great book uses words like "tragedy" or "sorrow" instead, the search engine misses it completely.

This project solves that exact problem. It is an AI-powered book recommendation system that understands the **meaning and emotion** behind what you type, rather than just matching keywords. You can describe what kind of mood or story you are looking for in plain English, and the system finds the most contextually relevant books for you.

---

## Problem Statement and Solution

### The Problem
1. **Keyword Restriction:** Traditional search engines fail when user query words do not match book description keywords (the vocabulary mismatch problem).
2. **Lack of Emotional Understanding:** Readers often search based on how they want to feel (e.g., "a cozy mystery for a rainy day"), which standard databases cannot parse.
3. **Cold Start Issue:** Collaborative filtering systems require thousands of user ratings before they can make recommendations. New or unrated books get left out.

### The Solution
1. **Semantic Embeddings:** Using HuggingFace's `all-MiniLM-L6-v2` transformer model, every book description and user query is converted into a 384-dimensional vector that captures its deeper context and meaning.
2. **Vector Similarity Search:** We store book vectors in ChromaDB. When a user enters a query, the system measures the mathematical distance (L2 / Cosine similarity) between the query vector and the book vectors to pull the closest matches.
3. **Decoupled Full-Stack Architecture:** A high-performance FastAPI backend handles model inference and vector search, while a modern React + TypeScript frontend presents the results with filters, pagination, and an analytics dashboard.

---

## Difficulties Faced and How They Were Tackled

Building an end-to-end AI system comes with real-world engineering challenges. Here are the major issues faced during development and how they were solved:

### 1. Extremely Slow Server Startup Time
* **Difficulty:** Initially, every time the backend server started up, it re-encoded all 5,100+ book descriptions from scratch to build the vector index. This took 8 to 12 minutes every single time.
* **How It Was Tackled:** The vector database module (`database/vector_store.py`) was refactored to use disk persistence. Now, the system checks if the `books/` directory already exists. If found, it loads the saved ChromaDB database in 2 to 4 seconds instead of re-building it.

### 2. Missing Metadata and App Crashes
* **Difficulty:** Some rows in the dataset had missing cover image URLs (`NaN` in `thumbnail`) or missing descriptions, which caused Python `TypeError` and `KeyError` crashes when trying to format output.
* **How It Was Tackled:** Strict data validation and cleaning was added in `data/loader.py` using Pandas `.fillna()` methods and explicit fallback values. If an image or description is missing, safe default values are automatically substituted without crashing the app.

### 3. ISBN Discrepancies Between ChromaDB and Pandas
* **Difficulty:** In early testing, ChromaDB sometimes returned an ISBN from a vector search that didn't match the Pandas metadata DataFrame, causing `KeyError` exceptions during result formatting.
* **How It Was Tackled:** A deduplication and verification step was added inside `recommender/search.py` before looking up details in the DataFrame. Unmatched ISBNs are skipped safely.

### 4. Monolithic Codebase Hard to Test
* **Difficulty:** Initially, all code was written inside a single 450+ line script (`gradio-dashboard.py`), making it difficult to debug, write unit tests, or integrate with React.
* **How It Was Tackled:** The entire backend was refactored into clean, independent layer modules: `data/`, `models/`, `database/`, `recommender/`, and `tests/`. This allowed the creation of an automated test suite of 26 unit and integration tests.

### 5. Managing Staging Issues with Git
* **Difficulty:** When preparing to push to GitHub, large folders like `.venv` and `book/node_modules/` were accidentally being tracked, leading to git errors.
* **How It Was Tackled:** Proper relative paths were configured in `.gitignore` and Git cache was cleared using `git rm -r --cached`, ensuring only source files and essential assets were pushed.

---

## Tech Stack

### Backend & AI
* Python 3.11
* FastAPI (Async REST API Framework)
* HuggingFace Sentence Transformers (`all-MiniLM-L6-v2`)
* LangChain (Orchestration)
* ChromaDB (Persistent Vector Database)
* Pandas & NumPy (Data Processing)
* Unittest (Automated Testing)

### Frontend
* React 18 with TypeScript
* Vite (Build Tool)
* Tailwind CSS (Styling)
* Framer Motion (Animations)

---

## Project Folder Structure

```text
Book-Recommender/
├── app.py                  Backend entry point & API server
├── config.py               Central configuration & paths
├── data/
│   └── loader.py           Data cleaning & CSV loading
├── models/
│   └── embeddings.py       Transformer model loader
├── database/
│   └── vector_store.py     ChromaDB storage manager
├── recommender/
│   ├── search.py           Vector search engine
│   ├── filter.py           Genre & emotion filtering
│   ├── formatter.py        Response formatting
│   └── pagination.py       Page slicing
├── tests/                  Automated unit and integration tests
├── books.csv               Book dataset (5,197 records)
├── books/                  ChromaDB local vector directory
└── book/                   React frontend application
    ├── src/                Frontend TypeScript components
    ├── package.json
    └── vite.config.ts
```

# Setup and Installation Guide

Follow these steps to run the complete AI-Powered Semantic Book Recommendation System locally on your machine.

---

## Prerequisites

Before getting started, make sure you have the following installed:

* **Python:** Version 3.11 or higher
* **Node.js:** Version 20 or higher
* **npm:** Version 10 or higher
* **Git:** Installed on your system

---

## Step 1: Clone the Repository

Open your terminal or Git Bash and clone the project:

```bash
git clone [https://github.com/kvy-design/Book-Recommender.git](https://github.com/kvy-design/Book-Recommender.git)
cd Book-Recommender
```
## Step 2: Setup and Run the Python Backend

1. **Create a virtual environment:**
   ```bash
   python -m venv .venv
Activate the virtual environment:

Windows (Git Bash / CMD):
```bash
source .venv/Scripts/activate
```
Linux / macOS:

```bash
source .venv/bin/activate
```
Install backend dependencies:

```bash
pip install fastapi uvicorn sentence-transformers langchain-community chromadb pandas numpy
```
Start the FastAPI backend server:

```bash
python -m uvicorn app:app --reload --port 8000
```
The FastAPI server will start at http://localhost:8000.

Interactive API Swagger documentation is available at http://localhost:8000/docs.

## Step 3: Setup and Run the React Frontend
Open a new terminal window, navigate to the book directory, and start the React application:

Navigate to the frontend folder:

```bash
cd book
```
Install Node.js dependencies:
```bash
npm install
```
Start the Vite development server:
```bash
npm run dev
```
The React frontend will run at http://localhost:5173.
(Optional) If you build the production assets using npm run build, FastAPI will serve the frontend directly at http://localhost:8000.

#Step 4: (Optional) Run Automated Test Suite
To run the complete automated test suite (26 unit and integration tests) across all backend modules:

```bash
# Ensure you are in the root project directory with your virtual environment activated
python -m unittest discover -s tests
```
