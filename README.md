# CodeAuth — Code Authorship Detection

CodeAuth is a machine-learning system that analyzes source code and estimates whether it is **Human-written, AI-generated, or Mixed-authorship**.

The project focuses on identifying statistical patterns associated with AI-generated code. It is intended as an **authorship-analysis aid**, not as definitive proof of who wrote a piece of code.

---

## 🚀 Current Status

The core machine-learning pipeline, inference system, and backend API are currently working.

### Completed

* [x] Dataset loading and exploration
* [x] Distribution analysis
* [x] Duplicate and label-conflict investigation
* [x] Train/test leakage detection and removal
* [x] Code-group creation
* [x] Class and language balancing
* [x] Group-aware train/validation splitting
* [x] Character-level TF-IDF baseline
* [x] Multiple classical ML model comparisons
* [x] SGD Classifier model selection
* [x] Language-wise evaluation
* [x] AI-source-wise evaluation
* [x] Model serialization with Joblib
* [x] Model loading
* [x] Single-code inference
* [x] Decision-score output
* [x] Confidence heuristic
* [x] Rule-based evidence generation
* [x] Code chunking
* [x] Chunk-level prediction
* [x] Mixed-authorship aggregation
* [x] FastAPI backend
* [x] API endpoint testing

### Current Phase

**Frontend development**

The next step is to build the frontend and connect it to the existing FastAPI backend.

```text
React + Vite Frontend
        ↓
POST /predict
        ↓
FastAPI Backend
        ↓
TF-IDF Vectorizer + SGD Classifier
        ↓
Prediction + Chunk Analysis + Evidence
        ↓
JSON Response
        ↓
Frontend Results
```

---

# 🧠 Machine Learning Approach

CodeAuth currently uses:

**Character-level TF-IDF + SGD Classifier**

The TF-IDF vectorizer is configured as:

```python
TfidfVectorizer(
    analyzer="char",
    ngram_range=(3, 5),
    min_df=2,
    max_features=100000,
    sublinear_tf=True
)
```

The selected classifier is:

```python
SGDClassifier(
    loss="hinge",
    max_iter=1000,
    tol=1e-3,
    random_state=42,
    class_weight="balanced"
)
```

Character-level n-grams are used because source code contains useful patterns in syntax fragments, punctuation, formatting, naming conventions, and recurring character sequences.

---

# 📊 Model Performance

The current model-selection validation results are:

| Model                            |   Accuracy |  Precision | Recall |         F1 | Balanced Accuracy |    ROC-AUC |
| -------------------------------- | ---------: | ---------: | -----: | ---------: | ----------------: | ---------: |
| **TF-IDF + SGD Classifier**      | **93.38%** | **94.05%** | 92.63% | **93.33%** |        **93.38%** |     97.73% |
| TF-IDF + Linear SVM              |     93.20% |     93.39% | 92.99% |     93.19% |            93.20% | **97.99%** |
| TF-IDF + Logistic Regression     |     90.63% |     89.55% | 91.99% |     90.76% |            90.63% |     96.90% |
| TF-IDF + Multinomial Naive Bayes |     77.61% |     71.14% | 92.92% |     80.58% |            77.61% |     91.69% |

The **TF-IDF + SGD Classifier** is the current selected model because it achieved the highest validation accuracy, precision, and F1 among the evaluated models.

The difference between SGD and Linear SVM is small, so SGD is considered the current practical choice rather than being described as universally superior.

---

# 🗂️ Dataset

The project uses the **CodeMirage** dataset.

The dataset contains source code from 10 programming languages:

* C
* C++
* C#
* Go
* HTML
* Java
* JavaScript
* PHP
* Python
* Ruby

AI-generated code comes from multiple AI sources, including:

* Claude
* DeepSeek
* Gemini
* GPT
* Llama
* o3
* Qwen

The original source labels were converted into a binary classification target:

```text
Human → 0
AI    → 1
```

The baseline dataset was balanced across Human/AI classes and programming languages.

---

# 🔐 Data Leakage Prevention

Code datasets can contain duplicate or highly similar samples, so data leakage was explicitly investigated before model training.

The preprocessing pipeline included:

1. Removing missing/empty code
2. Generating exact code hashes
3. Detecting conflicting duplicate groups
4. Removing conflicting groups
5. Checking exact code overlap between training and testing data
6. Removing overlapping code
7. Creating code-based group IDs
8. Balancing the dataset
9. Performing a group-aware train/validation split

The validation split uses:

```python
StratifiedGroupKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)
```

This prevents the same code group from appearing in both training and validation.

---

# 📈 Dataset Statistics

After cleaning:

```text
Training rows:       146,987
Testing rows:         62,995
Training code groups: 146,913
```

The balanced baseline dataset contains:

```text
Human: 6,990
AI:    6,990
Total: 13,980
```

The balanced dataset contains 699 samples per language for each class.

---

# 🔎 Mixed-Authorship Detection

CodeAuth can analyze an entire source file at the chunk level.

The current implementation divides code into fixed-size chunks:

```text
5 lines per chunk
Minimum 2 non-empty lines
```

Each valid chunk is independently passed through the trained TF-IDF + SGD pipeline.

Example:

```text
Complete Source File
        ↓
   Split into chunks
        ↓
 ┌───────────────┐
 │    Chunk 1    │ → AI
 ├───────────────┤
 │    Chunk 2    │ → Human
 ├───────────────┤
 │    Chunk 3    │ → Human
 └───────────────┘
        ↓
    Aggregation
        ↓
      Mixed
```

### Aggregation Rules

| AI chunks           | Human chunks | Overall result        |
| ------------------- | ------------ | --------------------- |
| ≥ 70%               | —            | **AI**                |
| —                   | ≥ 70%        | **Human**             |
| Neither reaches 70% |              | **Mixed**             |
| No valid chunks     |              | **Insufficient Code** |

The system also reports:

* Total chunks
* AI chunks
* Human chunks
* AI percentage
* Human percentage
* Individual chunk predictions
* Chunk decision scores

---

# 💡 Evidence Generation

CodeAuth provides rule-based evidence alongside the ML prediction.

The evidence system uses handcrafted code features such as:

* Comment ratio
* Identifier count
* Identifier length
* Snake_case usage
* CamelCase usage
* PascalCase usage
* Uppercase identifiers
* Single-character identifiers
* Identifiers containing digits

These features can produce human-readable observations such as:

* Low comment ratio
* Relatively high comment ratio
* Snake_case more frequent than CamelCase
* CamelCase more frequent than Snake_case
* Descriptive identifiers
* Many single-character identifiers
* Identifiers containing digits

> **Important:** These are heuristic observations. They are not direct explanations of the SGD classifier's internal decision boundary.

---

# ⚙️ Backend

The current backend is implemented using **FastAPI**.

```text
backend/
├── app.py
├── inference.py
├── requirements.txt
│
└── model/
    ├── vectorizer.pkl
    └── sgd_model.pkl
```

### API Endpoints

```text
GET  /health
POST /predict
```

### Health Check

```http
GET /health
```

Response:

```json
{
  "status": "ok"
}
```

### Prediction

```http
POST /predict
```

Request:

```json
{
  "code": "def add(a, b):\n    return a + b"
}
```

The backend processes the request through the existing inference pipeline and returns the prediction, decision score, confidence, evidence, and chunk-level analysis.

FastAPI's local Swagger documentation is available at:

```text
http://127.0.0.1:8000/docs
```

---

# 🧪 Inference Pipeline

The saved model artifacts are:

```text
vectorizer.pkl
sgd_model.pkl
```

Inference follows:

```text
User Code
    ↓
TF-IDF Vectorizer
    ↓
SGD Classifier
    ↓
Prediction
    ↓
Decision Score
    ↓
Confidence
    ↓
Evidence
    ↓
Chunk Analysis
    ↓
Overall Assessment
```

The classifier returns:

```text
1 → AI
0 → Human
```

The SGD classifier's `decision_function()` is used to obtain the decision score.

---

# 📊 Confidence

A simple heuristic confidence level is calculated from the absolute decision score:

```python
score = abs(decision_score)

if score < 0.25:
    return "Low"
elif score < 0.75:
    return "Moderate"
else:
    return "High"
```

This is **not a calibrated probability**.

---

# ⚠️ Limitations

Code authorship detection is inherently probabilistic.

The current system has several known limitations:

* Very short or simple code can be misclassified.
* Performance varies between AI sources.
* Decision scores are not calibrated probabilities.
* Evidence generation is heuristic.
* Fixed-size chunking can split logical code structures.
* Very small chunks can produce unstable predictions.
* Current model-selection results are based on the project's validation split.
* The system should not be treated as definitive proof of authorship.

For example:

```python
def add(a, b):
    return a + b
```

was classified as AI with a low positive decision score during testing.

This demonstrates that the model detects learned statistical patterns rather than proving who actually wrote the code.

---

# 🛠️ Tech Stack

### Machine Learning

* Python
* scikit-learn
* pandas
* NumPy
* Hugging Face Datasets
* Joblib

### Backend

* FastAPI
* Uvicorn
* Python 3.12

### Frontend

* React
* Vite

*Frontend implementation is currently in progress.*

---

# 📁 Project Structure

Current repository structure:

```text
CodeAuth/
│
├── README.md
├── CURRENT_STATUS.md
├── PROBLEM_STATEMENT.md
├── PROJECT_CONTEXT.md
├── .gitignore
│
├── backend/
│   ├── app.py
│   ├── inference.py
│   ├── requirements.txt
│   │
│   └── model/
│       ├── vectorizer.pkl
│       └── sgd_model.pkl
│
└── frontend/
```

The frontend directory will be populated as frontend development progresses.

---

# 🗺️ Roadmap

## Phase 1 — ML Foundation

* [x] Dataset analysis
* [x] Data cleaning
* [x] Duplicate investigation
* [x] Leakage investigation
* [x] Balanced dataset
* [x] Safe validation split
* [x] Model comparison
* [x] Best-model selection

## Phase 2 — Inference

* [x] Model serialization
* [x] Model loading
* [x] Single-code prediction
* [x] Decision scores
* [x] Confidence heuristic
* [x] Evidence generation
* [x] Chunk-level analysis
* [x] Mixed-authorship detection

## Phase 3 — Backend

* [x] FastAPI application
* [x] Model integration
* [x] `/health` endpoint
* [x] `/predict` endpoint
* [x] Local API testing

## Phase 4 — Frontend

* [x] React + Vite application
* [x] Code editor/input
* [x] Analyze button
* [x] Overall authorship result
* [x] AI/Human percentages
* [x] Confidence display
* [x] Evidence display
* [x] Chunk-level results
* [x] Backend integration

## Phase 5 — Deployment & Finalization

* [ ] End-to-end local testing
* [ ] Deployment
* [ ] Real-user feedback/testing
* [ ] UI polish
* [ ] Final documentation
* [ ] Clean external test protocol

---

# 🎯 Project Philosophy

CodeAuth intentionally prioritizes a **simple, reliable, evidence-driven classical ML pipeline** rather than unnecessary model complexity.

The development approach is:

```text
Understand
    ↓
Clean
    ↓
Split safely
    ↓
Establish baseline
    ↓
Engineer useful features
    ↓
Compare a small number of models
    ↓
Select best model
    ↓
Build inference
    ↓
Build backend
    ↓
Build frontend
    ↓
Deploy
```

New model architectures, feature sets, or extensive hyperparameter searches will only be introduced if testing reveals a concrete problem that justifies the additional complexity.

---

# 📌 Disclaimer

CodeAuth estimates authorship based on statistical patterns learned from its training data.

A prediction of **AI** does not prove that AI generated the code.

A prediction of **Human** does not prove that the code was written without AI assistance.

A **Mixed** prediction indicates that different analyzed chunks received different classifications; it does not establish the actual authorship history of the file.

CodeAuth is intended for **research, experimentation, educational use, and code-analysis assistance**, not definitive forensic authorship attribution.
