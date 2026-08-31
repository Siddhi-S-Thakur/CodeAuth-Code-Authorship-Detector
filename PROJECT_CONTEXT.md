# PROJECT_CONTEXT.md

# Code Authorship Detection — Project Context

## 1. Project overview

This project is a machine-learning system for detecting whether source code is **Human-written or AI-generated**.

The project originated as a 24-hour hackathon project and is being continued after the hackathon. The implementation is currently being developed primarily in Google Colab for model training/experimentation, with deployment/frontend/backend planned separately.

The current ML approach is a **classical machine-learning pipeline using character-level TF-IDF features and linear classifiers**.

---

## 2. Dataset

The project uses the **CodeMirage** dataset loaded with `datasets.load_dataset`.

Initial dataset sizes:

- Training: 146,992 rows
- Testing: 62,996 rows

The dataset contains:

- `code`
- `language`
- `source`
- `variant`

### Languages

10 programming languages are represented:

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

### Sources

AI-generated code comes from 10 AI sources:

- claude-3.5-haiku
- deepseek-r1
- deepseek-v3
- gemini-2.0-flash
- gemini-2.0-flash-thinking-exp
- gemini-2.0-pro-exp
- gpt-4o-mini
- llama3.3-70b
- o3-mini
- qwen2.5-coder

There is also a `Human` source.

### Variants

The dataset contains:

- `Normal`
- `Paraphrased`
- `None`

For the duplicate investigation, exact duplicate code was observed where the code itself was identical but the `variant` differed between `Normal` and `Paraphrased`. This was treated as the same underlying code for duplicate/leakage analysis.

---

## 3. Labels

A new binary `label` was created:

- `Human` source → `Human`
- Every non-Human source → `AI`

Numerical mapping used by the model:

- Human → 0
- AI → 1

---

## 4. Hardware / development setup

The user's laptop has an integrated GPU, so model training is primarily performed in **Google Colab**.

The intended application development workflow is:

- Model training/experimentation → Google Colab
- Frontend/backend → Antigravity or OpenCode
- Saved ML artifacts → joblib `.pkl` files

The project is being developed with a strict hackathon-style time constraint, so unnecessary model/feature experimentation should be avoided.

---

## 5. Current ML architecture

Current main pipeline:

```text
CodeMirage Dataset
        ↓
Data inspection
        ↓
Duplicate/conflict investigation
        ↓
Train/test leakage check
        ↓
Class/language/source balancing
        ↓
Group-aware train/validation split
        ↓
Character-level TF-IDF
        ↓
Linear classifiers
        ↓
Evaluation
        ↓
Best model selection
        ↓
Saved vectorizer + model
        ↓
Code prediction
        ↓
Chunk-level analysis
        ↓
Overall Human / AI / Mixed assessment
```

The current best model is:

**TF-IDF + SGDClassifier**

---

## 6. TF-IDF configuration

The current vectorizer is:

```python
TfidfVectorizer(
    analyzer="char",
    ngram_range=(3, 5),
    min_df=2,
    max_features=100000,
    sublinear_tf=True
)
```

This uses character n-grams rather than word tokens.

The vectorizer is fitted only on training code and then used to transform validation/test/user code.

---

## 7. Important preprocessing decisions

The project performs preprocessing because the classical ML models learn from the representation supplied to them.

The workflow includes:

1. Remove missing/empty code.
2. Generate exact code hashes.
3. Detect conflicting duplicate code groups.
4. Remove conflicting groups.
5. Check exact code overlap between training and testing data.
6. Remove the overlapping code.
7. Create `group_id` from `code_hash`.
8. Balance the dataset.
9. Use `StratifiedGroupKFold` so the same code group does not appear in both training and validation.

After leakage/conflict cleaning:

- Total training rows: 146,987
- Unique code groups: 146,913
- Human groups: 6,999
- AI groups: 139,914

There was:

- 1 conflicting code group, resulting in 2 rows being removed.
- 1 exact code hash overlapping between train and test, and that overlap was removed from both.

---

## 8. Balanced baseline dataset

Human data was sampled at:

- 699 samples per language
- 10 languages
- 6,990 Human samples total

AI data was sampled at:

- 699 samples per language
- 10 languages
- 6,990 AI samples total

The AI source sampling rotates which source receives 69 samples, while the other sources receive 70, producing 699 AI samples per language.

Final baseline dataset:

- 13,980 samples
- 6,990 Human
- 6,990 AI

This was shuffled with `random_state=42`.

---

## 9. Train/validation split

`StratifiedGroupKFold` was used with:

```python
n_splits=5
shuffle=True
random_state=42
```

The first fold was selected.

The split is:

- stratified by label
- group-aware using `group_id`

The project explicitly checked that there was no group overlap between training and validation.

---

## 10. Models investigated

The following models have been evaluated:

1. TF-IDF + Logistic Regression
2. TF-IDF + Linear SVM
3. TF-IDF + Multinomial Naive Bayes
4. TF-IDF + SGD Classifier
5. Handcrafted Features + Logistic Regression
6. TF-IDF + Handcrafted Features + Linear SVM

The current best model is TF-IDF + SGD Classifier based on validation F1/accuracy among the evaluated models.

---

## 11. Handcrafted features

Two feature extraction functions were implemented.

### Basic code features

The current implementation extracts:

- `total_lines`
- `non_empty_lines`
- `blank_lines`
- `avg_line_length`
- `max_line_length`
- `comment_lines`
- `comment_ratio`

### Naming features

The current implementation extracts:

- `identifier_count`
- `avg_identifier_length`
- `snake_case_count`
- `camel_case_count`
- `pascal_case_count`
- `uppercase_identifier_count`
- `single_char_identifier_count`
- `identifier_digit_count`

It also calculates ratio/density features:

- `identifier_density`
- `snake_case_ratio`
- `camel_case_ratio`
- `pascal_case_ratio`
- `uppercase_identifier_ratio`
- `single_char_identifier_ratio`
- `identifier_digit_ratio`

These handcrafted features were experimentally compared against TF-IDF.

Important result: handcrafted features alone performed substantially worse than character TF-IDF, so they are **not the current primary model representation**.

The fused TF-IDF + handcrafted-feature SVM also did not improve over the plain TF-IDF SVM.

---

## 12. Evidence generation

A rule-based `generate_evidence()` function was implemented separately from the ML prediction.

It can generate explanations based on handcrafted features, including:

- relatively large code sample
- low/high comment ratio
- snake_case vs CamelCase frequency
- descriptive identifiers
- many single-character identifiers
- identifiers containing digits

These evidence statements are **heuristic explanations**. They are not the learned reasons used internally by the SGD model.

---

## 13. Current inference functionality

The saved artifacts are:

```text
vectorizer.pkl
sgd_model.pkl
```

They are loaded using `joblib`.

The prediction pipeline:

```text
User code
   ↓
Loaded TF-IDF vectorizer
   ↓
Loaded SGD model
   ↓
Prediction
   ↓
Decision score
```

The system maps:

- prediction `1` → AI
- prediction `0` → Human

The SGD model uses `decision_function()` to obtain a decision score.

---

## 14. Chunk-level authorship detection

A chunking system has been implemented.

Current default:

```python
lines_per_chunk = 5
min_non_empty_lines = 2
```

Code is split into fixed 5-line chunks.

Chunks containing fewer than 2 non-empty lines are ignored.

Each valid chunk is independently passed through the saved TF-IDF + SGD pipeline.

Each chunk returns:

- chunk number
- code
- prediction
- decision score

---

## 15. Overall Mixed-authorship detection

A separate `aggregate_authorship()` function combines chunk-level predictions.

Current rule:

- AI percentage >= 70% → `AI`
- Human percentage >= 70% → `Human`
- Otherwise → `Mixed`

If there are no valid chunks:

- `Insufficient Code`

The current output also reports:

- total chunks
- AI chunks
- Human chunks
- AI percentage
- Human percentage

---

## 16. Important current limitation

The model can classify very short/basic code incorrectly.

For example, the simple function:

```python
def add(a, b):
    return a + b
```

was predicted as AI with a low positive decision score.

This demonstrates an important limitation:

> AI-authorship detection is probabilistic pattern classification, not proof of who actually wrote a piece of code.

A human can naturally write code that resembles patterns learned from AI-generated examples.

This limitation should be communicated in the final application.

---

## 17. Project development principle

The project is intentionally following a minimal, evidence-driven workflow:

```text
Understand
→ Clean
→ Split safely
→ Establish baseline
→ Engineer useful features
→ Compare a small number of models
→ Select best model
→ Build inference
→ Build chunk analysis
→ Deploy
```

Do not add unnecessary neural networks, feature sets, hyperparameter searches, or complex architecture unless there is a clear problem that justifies them.
