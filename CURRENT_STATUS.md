# CURRENT_STATUS.md

# Code Authorship Detection — Current Status

Last documented state: backend inference and FastAPI API implemented and successfully tested; frontend is the next phase.

---

# 1. Overall status

## Completed

- [x] Dataset loading
- [x] Dataset exploration
- [x] Distribution analysis
- [x] Duplicate investigation
- [x] Label conflict investigation
- [x] Train/test leakage check
- [x] Leakage removal
- [x] Group ID creation
- [x] Class balancing
- [x] Group-aware train/validation split
- [x] Character TF-IDF baseline
- [x] Logistic Regression
- [x] Linear SVM
- [x] Handcrafted feature extraction
- [x] Handcrafted-feature Logistic Regression
- [x] TF-IDF + handcrafted-feature SVM
- [x] Multinomial Naive Bayes
- [x] SGD Classifier
- [x] Model comparison
- [x] Language-wise evaluation
- [x] AI-source-wise evaluation
- [x] Model saving with joblib
- [x] Model loading with joblib
- [x] Single-code prediction
- [x] Decision-score output
- [x] Basic confidence levels
- [x] Rule-based evidence generation
- [x] Code chunking
- [x] Chunk-level prediction
- [x] Mixed-authorship aggregation

## Completed

- [x] Final frontend
- [x] Backend/API prototype

## Not yet completed

- [ ] Deployment
- [ ] Real-user feedback/testing
- [ ] Final UI presentation
- [ ] Final project documentation/README
- [ ] Final testing using a clean external test protocol

---

# 2. Data cleaning status

Initial training dataset:

- 146,992 rows

After removing empty code:

- 146,990 rows

A conflicting duplicate group was found:

- 1 conflicting code group
- 2 rows removed

After cleaning:

- 146,988 rows

An exact train/test code overlap was found:

- 1 overlapping code hash

That code was removed from both datasets.

Final processed training dataset:

- 146,987 rows

Final processed testing dataset:

- 62,995 rows

Final training code groups:

- 146,913 unique groups

Groups by label:

- AI: 139,914
- Human: 6,999

---

# 3. Balanced dataset

Human:

- 699 samples per language
- 10 languages
- 6,990 total

AI:

- 699 samples per language
- 10 languages
- 6,990 total

Balanced dataset:

- 13,980 samples
- 6,990 Human
- 6,990 AI

The balanced dataset is stored in the notebook as:

```text
/content/code_authorship_baseline.csv
```

---

# 4. Validation split

`StratifiedGroupKFold` was used:

```python
StratifiedGroupKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)
```

The first fold was used.

The split preserves label stratification and prevents identical `group_id` values from appearing across train and validation.

---

# 5. Primary feature representation

Current TF-IDF:

```python
TfidfVectorizer(
    analyzer="char",
    ngram_range=(3, 5),
    min_df=2,
    max_features=100000,
    sublinear_tf=True
)
```

Character n-grams were selected because source code contains useful character-level patterns such as syntax fragments, naming patterns, punctuation, formatting, and common code structures.

---

# 6. Model comparison

Final validation comparison:

| Model | Accuracy | Precision | Recall | F1 | Balanced Accuracy | ROC-AUC |
|---|---:|---:|---:|---:|---:|---:|
| TF-IDF + SGD Classifier | 0.933834 | 0.940450 | 0.926323 | 0.933333 | 0.933834 | 0.977330 |
| TF-IDF + Linear SVM | 0.932046 | 0.933908 | 0.929900 | 0.931900 | 0.932046 | 0.979942 |
| TF-IDF + Logistic Regression | 0.906295 | 0.895543 | 0.919886 | 0.907551 | 0.906295 | 0.968961 |
| TF-IDF + Multinomial Naive Bayes | 0.776109 | 0.711391 | 0.929185 | 0.805831 | 0.776109 | 0.916882 |

Current selected model:

**TF-IDF + SGD Classifier**

Reason:

- Highest accuracy among evaluated models.
- Highest F1 among evaluated models.
- Highest precision among evaluated models.
- Slightly lower ROC-AUC than SVM, but still very strong.
- Overall validation performance makes SGD the current practical choice.

The difference is small between SGD and SVM, so this should not be described as SGD being universally superior. It is the current selected model for this project based on the evaluated metrics.

---

# 7. Earlier baseline comparison

Initial two-model comparison:

### Logistic Regression

- Accuracy: 0.906295
- Precision: 0.895543
- Recall: 0.919886
- F1: 0.907551
- Balanced Accuracy: 0.906295
- ROC-AUC: 0.968961

### Linear SVM

- Accuracy: 0.932046
- Precision: 0.933908
- Recall: 0.929900
- F1: 0.931900
- Balanced Accuracy: 0.932046
- ROC-AUC: 0.979942

SVM substantially improved over Logistic Regression.

---

# 8. Handcrafted features

Basic features investigated:

- total_lines
- non_empty_lines
- blank_lines
- avg_line_length
- max_line_length
- comment_lines
- comment_ratio

Naming features investigated:

- identifier_count
- avg_identifier_length
- snake_case_count
- camel_case_count
- pascal_case_count
- uppercase_identifier_count
- single_char_identifier_count
- identifier_digit_count
- identifier_density
- snake_case_ratio
- camel_case_ratio
- pascal_case_ratio
- uppercase_identifier_ratio
- single_char_identifier_ratio
- identifier_digit_ratio

Some observed Human vs AI differences included:

- AI had higher average total lines.
- AI had higher average non-empty lines.
- Human had substantially higher average comment lines.
- Human comment ratio was approximately 0.208 versus approximately 0.095 for AI.
- AI had higher average identifier length.
- AI had higher camelCase and snake_case counts in the observed validation data.

However, handcrafted features alone were not sufficient.

---

# 9. Handcrafted-feature model result

Handcrafted Features + Logistic Regression:

- Accuracy: 0.710658
- Precision: 0.707248
- Recall: 0.718884
- F1: 0.713019
- Balanced Accuracy: 0.710658
- ROC-AUC: 0.787519

This was far below the TF-IDF models.

Conclusion:

**Handcrafted features are useful for analysis/evidence, but they are not currently the primary predictive representation.**

---

# 10. Feature fusion experiment

A fused representation was tested:

```text
TF-IDF features
+
Standardized handcrafted features
```

The fused SVM result:

- Accuracy: 0.930973
- Precision: 0.930050
- Recall: 0.932046
- F1: 0.931047
- Balanced Accuracy: 0.930973

Plain TF-IDF + Linear SVM:

- Accuracy: 0.932046
- F1: 0.931900
- Balanced Accuracy: 0.932046

Therefore, feature fusion did **not** improve the baseline SVM and is not being used in the final inference model.

---

# 11. SGD configuration

Current model:

```python
SGDClassifier(
    loss="hinge",
    max_iter=1000,
    tol=1e-3,
    random_state=42,
    class_weight="balanced"
)
```

Validation performance:

- Accuracy: 0.9338340486
- Precision: 0.9404502542
- Recall: 0.9263233190
- F1: 0.9333333333
- Balanced Accuracy: 0.9338340486
- ROC-AUC: 0.9773301733

---

# 12. SGD language-wise performance

| Language | Accuracy | Precision | Recall | F1 |
|---|---:|---:|---:|---:|
| CPP | 0.963899 | 0.970588 | 0.956522 | 0.963504 |
| Java | 0.954704 | 0.952703 | 0.959184 | 0.955932 |
| Ruby | 0.952381 | 0.935484 | 0.973154 | 0.953947 |
| C | 0.946970 | 0.948529 | 0.948529 | 0.948529 |
| HTML | 0.923077 | 1.000000 | 0.866242 | 0.928328 |
| PHP | 0.931298 | 0.966387 | 0.891473 | 0.927419 |
| Python | 0.925267 | 0.910448 | 0.931298 | 0.920755 |
| CSharp | 0.920455 | 0.909774 | 0.930769 | 0.920152 |
| JavaScript | 0.912621 | 0.914474 | 0.908496 | 0.911475 |
| Go | 0.908772 | 0.898438 | 0.898438 | 0.898438 |

Best observed language: CPP.

Lowest observed language F1: Go.

---

# 13. SGD AI-source performance

AI-source results:

| AI source | Recall | F1 |
|---|---:|---:|
| gpt-4o-mini | 1.000000 | 1.000000 |
| o3-mini | 1.000000 | 1.000000 |
| qwen2.5-coder | 0.983471 | 0.991667 |
| claude-3.5-haiku | 0.980000 | 0.989899 |
| deepseek-r1 | 0.976000 | 0.987854 |
| deepseek-v3 | 0.964072 | 0.981707 |
| llama3.3-70b | 0.961240 | 0.980237 |
| gemini-2.0-flash-thinking-exp | 0.885906 | 0.939502 |
| gemini-2.0-flash | 0.818898 | 0.900433 |
| gemini-2.0-pro-exp | 0.704698 | 0.826772 |

Important observation:

The model performs much better on some AI sources than others.

`gemini-2.0-pro-exp` is currently the most difficult AI source in the validation results.

This means the model should not be described as equally reliable for every AI generator.

---

# 14. Model artifacts

The selected model and vectorizer have been saved using joblib:

```text
vectorizer.pkl
sgd_model.pkl
```

They have also been successfully loaded again.

Verified types:

```text
<class 'sklearn.feature_extraction.text.TfidfVectorizer'>
<class 'sklearn.linear_model._stochastic_gradient.SGDClassifier'>
```

---

# 15. Current inference function

The notebook contains:

```python
def predict_code(code):
    code_tfidf = loaded_vectorizer.transform([code])
    prediction = loaded_model.predict(code_tfidf)[0]
    decision_score = loaded_model.decision_function(code_tfidf)[0]

    if prediction == 1:
        label = "AI"
    else:
        label = "Human"

    return {
        "prediction": label,
        "decision_score": float(decision_score)
    }
```

---

# 16. Confidence levels

A simple confidence heuristic was implemented using the absolute decision score:

```python
score = abs(decision_score)

if score < 0.25:
    return "Low"
elif score < 0.75:
    return "Moderate"
else:
    return "High"
```

This is a heuristic confidence label, not a calibrated probability.

---

# 17. Evidence generation

`generate_evidence()` uses handcrafted features to produce human-readable observations.

Examples:

- Low comment ratio
- Relatively high comment ratio
- snake_case more frequent than CamelCase
- CamelCase more frequent than snake_case
- Descriptive identifiers
- Many single-character identifiers
- Identifiers containing digits

Important:

**These evidence statements are rule-based and are not direct explanations of the SGD model's internal decision boundary.**

---

# 18. Testing observations

The model was tested with simple snippets.

Example:

```python
def add(a, b):
    return a + b
```

Observed result:

- Prediction: AI
- Decision score: approximately `0.1993`
- Confidence: Low

The same basic function can therefore be incorrectly classified as AI.

A version with descriptive names was also classified as AI with a higher positive decision score.

This reinforces that the model detects learned statistical patterns rather than proving authorship.

---

# 19. Chunk analysis

Implemented:

```python
split_code_into_chunks()
analyze_chunks()
aggregate_authorship()
```

Current defaults:

```text
5 lines per chunk
minimum 2 non-empty lines
```

Example tested code produced:

```text
Chunk 1: AI | Decision score = 0.2807
Chunk 2: Human | Decision score = -0.0592
Chunk 3: Human | Decision score = -0.0339
```

Aggregation:

```text
Overall Assessment
Prediction: Mixed
Total chunks: 3
AI chunks: 1
Human chunks: 2
AI percentage: 33.33%
Human percentage: 66.67%
```

This demonstrates that the current prototype can detect a file as `Mixed` when chunk-level predictions are split between Human and AI.

---

# 20. Current known limitations

1. Very short/simple code can be misclassified.
2. AI-source performance is uneven.
3. Decision scores are not calibrated probabilities.
4. Evidence generation is heuristic rather than model-explanation-based.
5. Fixed-size chunking can split logical code structures.
6. Chunk-level predictions can be unstable for very small chunks.
7. Current evaluation is based on the validation split created from the balanced dataset.
8. The original dataset test set has been cleaned for leakage, but the current notebook's main model-selection results are validation results.
9. The system should not be presented as definitive proof of authorship.

---

# 21. Current next phase

The immediate next phase is:

**Build the frontend and connect it to the working FastAPI backend.**

Target architecture:

```text
React + Vite Frontend
   ↓
POST /predict
   ↓
FastAPI Backend
   ↓
Loaded vectorizer + SGD model
   ↓
Prediction
   ↓
Chunk analysis / evidence
   ↓
JSON response
   ↓
Result displayed to user
```

The planned frontend should provide:

- Code input/editor
- Analyze button
- Overall Human / AI / Mixed assessment
- AI/Human percentages
- Confidence level
- Rule-based evidence
- Chunk-level analysis

Keep the frontend intentionally simple for the hackathon time constraint.

After the frontend is working:

```text
Frontend
→ Backend integration
→ Local end-to-end testing
→ Deployment
→ Real-user testing/feedback
→ Final UI polish
→ README/documentation
→ Clean external test protocol
```

Do NOT start another large model-search or feature-engineering phase unless deployment testing reveals a concrete model problem.

---

# 22. Backend/API implementation status

The deployment-facing inference layer has now been implemented locally.

Backend structure:

```text
backend/
├── app.py
├── inference.py
├── requirements.txt
└── model/
    ├── vectorizer.pkl
    └── sgd_model.pkl
```

## Inference layer

`inference.py` loads the saved artifacts and has been successfully tested.

Verified loaded types:

```text
TfidfVectorizer
SGDClassifier
```

Working inference functions:

```text
analyze_code()
analyze_complete_code()
```

The complete analysis returns:

- prediction
- decision score
- confidence
- evidence
- overall prediction
- chunk counts
- AI/Human percentages
- chunk-level results

## Python environment

A dedicated Python 3.12 virtual environment is being used for the backend.

Dependencies were installed successfully from:

```text
requirements.txt
```

The required scikit-learn version is pinned to:

```text
scikit-learn==1.6.1
```

This matches the version used to create the saved model artifacts.

## FastAPI API

`app.py` exposes:

```text
GET  /health
POST /predict
```

The API starts successfully with Uvicorn.

Swagger/OpenAPI documentation is available locally at:

```text
http://127.0.0.1:8000/docs
```

## API testing

`GET /health` was successfully tested.

Expected response:

```json
{
  "status": "ok"
}
```

`POST /predict` was successfully tested with the required JSON format:

```json
{
  "code": "..."
}
```

A multi-line code sample was successfully processed through:

```text
HTTP request
→ FastAPI
→ inference.py
→ TF-IDF vectorizer
→ SGD model
→ chunk analysis
→ JSON response
```

An initial `422 Unprocessable Entity` occurred because raw Python code was sent instead of the required JSON object. This was a request-format issue; the corrected request succeeded.

## Current backend status

**Backend/API prototype is working end-to-end locally.**

No additional ML model or feature-engineering phase is currently justified.

---

# 22. Time constraint

This project is intentionally being completed under approximately the original hackathon constraint:

- roughly 3 days
- roughly 5–6 hours/day

Therefore, the priority is:

```text
Working model
→ Working inference
→ Working backend
→ Working frontend
→ Deployment
→ Real feedback
```

rather than adding unnecessary complexity.
