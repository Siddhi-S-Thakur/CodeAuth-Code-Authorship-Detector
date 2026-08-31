# PROBLEM_STATEMENT.md

# Code Authorship Detection

## 1. Problem

AI coding assistants can generate source code that is difficult to distinguish from human-written code.

The goal of this project is to build a machine-learning system that analyzes source code and estimates whether it is:

- Human-written
- AI-generated
- Mixed-authorship

The system is intended as an authorship-analysis aid, not as absolute proof of authorship.

---

## 2. Core objective

Given a source-code input, the system should analyze its coding patterns and return an authorship prediction.

For a normal code sample:

```text
Input Code
    ↓
Preprocessing / TF-IDF
    ↓
Trained classifier
    ↓
Human or AI
```

---

## 3. Mixed-authorship objective

Real-world code may contain sections written by different authors.

Therefore, the project also supports chunk-level analysis:

```text
Complete Code
      ↓
Split into chunks
      ↓
Classify each chunk
      ↓
AI/Human chunk distribution
      ↓
Overall assessment
```

The current implementation uses 5-line chunks.

The overall result is:

- `AI` if at least 70% of valid chunks are classified as AI.
- `Human` if at least 70% of valid chunks are classified as Human.
- `Mixed` otherwise.

---

## 4. Input

The system accepts source code as text.

The dataset used for model development contains code from:

- C
- CPP
- CSharp
- Go
- HTML
- Java
- JavaScript
- PHP
- Python
- Ruby

---

## 5. Output

For individual code analysis, the current system returns:

- Prediction: `AI` or `Human`
- Decision score
- Confidence level
- Rule-based evidence

For chunk analysis, it returns:

- Chunk number
- Chunk code
- Prediction
- Decision score

For complete-file analysis, it additionally returns:

- Overall prediction
- Total chunks
- AI chunks
- Human chunks
- AI percentage
- Human percentage

---

## 6. Intended use

Potential use cases include:

- Educational environments
- Code-review assistance
- Research into AI-generated programming code
- Analysis of mixed human/AI code
- Demonstration of machine-learning approaches to code authorship detection

The system should not be presented as a definitive forensic authorship detector.

---

## 7. Technical approach

The current primary model uses:

**Character-level TF-IDF + SGD Classifier**

The TF-IDF configuration uses character n-grams from 3 to 5 characters, with up to 100,000 features.

The classifier is:

```python
SGDClassifier(
    loss="hinge",
    max_iter=1000,
    tol=1e-3,
    random_state=42,
    class_weight="balanced"
)
```

---

## 8. Success criterion

The immediate goal is not to maximize model complexity.

The project aims to produce a practical prototype with:

1. Strong validation performance.
2. Safe data splitting without code leakage.
3. Reusable saved model artifacts.
4. Working code prediction.
5. Chunk-level analysis.
6. Mixed-authorship detection.
7. A simple deployable interface.
8. Clear communication of limitations.
