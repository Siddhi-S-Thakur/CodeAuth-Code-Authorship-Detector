from pathlib import Path
import joblib


# --------------------------------------------------
# 1. Locate model artifacts
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "model"

VECTORIZER_PATH = MODEL_DIR / "vectorizer.pkl"
MODEL_PATH = MODEL_DIR / "sgd_model.pkl"


# --------------------------------------------------
# 2. Load model artifacts
# --------------------------------------------------

vectorizer = joblib.load(VECTORIZER_PATH)
model = joblib.load(MODEL_PATH)


# --------------------------------------------------
# 3. Confidence heuristic
# --------------------------------------------------

def get_confidence_level(decision_score):
    """
    Convert the absolute SGD decision score into the
    project's existing heuristic confidence level.

    This is NOT a calibrated probability.
    """

    score = abs(decision_score)

    if score < 0.25:
        return "Low"
    elif score < 0.75:
        return "Moderate"
    else:
        return "High"


# --------------------------------------------------
# 4. Basic code features
# --------------------------------------------------

def extract_basic_features(code):
    """
    Extract the basic code-level features used by the
    existing rule-based evidence system.
    """

    lines = code.splitlines()

    total_lines = len(lines)
    non_empty_lines = sum(1 for line in lines if line.strip())
    blank_lines = total_lines - non_empty_lines

    if non_empty_lines > 0:
        avg_line_length = sum(
            len(line) for line in lines if line.strip()
        ) / non_empty_lines
    else:
        avg_line_length = 0

    max_line_length = max(
        (len(line) for line in lines),
        default=0
    )

    comment_lines = sum(
        1 for line in lines
        if line.strip().startswith(("#", "//", "/*", "*", "*/"))
    )

    comment_ratio = (
        comment_lines / non_empty_lines
        if non_empty_lines > 0
        else 0
    )

    return {
        "total_lines": total_lines,
        "non_empty_lines": non_empty_lines,
        "blank_lines": blank_lines,
        "avg_line_length": avg_line_length,
        "max_line_length": max_line_length,
        "comment_lines": comment_lines,
        "comment_ratio": comment_ratio,
    }


# --------------------------------------------------
# 5. Naming features
# --------------------------------------------------

def extract_naming_features(code):
    """
    Extract the naming-related handcrafted features
    used by the existing evidence generation.
    """

    import re

    identifiers = re.findall(
        r"\b[A-Za-z_][A-Za-z0-9_]*\b",
        code
    )

    identifier_count = len(identifiers)

    if identifier_count > 0:
        avg_identifier_length = sum(
            len(identifier)
            for identifier in identifiers
        ) / identifier_count
    else:
        avg_identifier_length = 0

    snake_case_count = sum(
        1 for identifier in identifiers
        if "_" in identifier and identifier.lower() == identifier
    )

    camel_case_count = sum(
        1 for identifier in identifiers
        if re.match(r"^[a-z]+[A-Z][A-Za-z0-9]*$", identifier)
    )

    pascal_case_count = sum(
        1 for identifier in identifiers
        if re.match(r"^[A-Z][a-z]+[A-Za-z0-9]*$", identifier)
    )

    uppercase_identifier_count = sum(
        1 for identifier in identifiers
        if identifier.isupper() and len(identifier) > 1
    )

    single_char_identifier_count = sum(
        1 for identifier in identifiers
        if len(identifier) == 1
    )

    identifier_digit_count = sum(
        1 for identifier in identifiers
        if any(char.isdigit() for char in identifier)
    )

    # Density / ratio features
    non_empty_lines = sum(
        1 for line in code.splitlines()
        if line.strip()
    )

    identifier_density = (
        identifier_count / non_empty_lines
        if non_empty_lines > 0
        else 0
    )

    snake_case_ratio = (
        snake_case_count / identifier_count
        if identifier_count > 0
        else 0
    )

    camel_case_ratio = (
        camel_case_count / identifier_count
        if identifier_count > 0
        else 0
    )

    pascal_case_ratio = (
        pascal_case_count / identifier_count
        if identifier_count > 0
        else 0
    )

    uppercase_identifier_ratio = (
        uppercase_identifier_count / identifier_count
        if identifier_count > 0
        else 0
    )

    single_char_identifier_ratio = (
        single_char_identifier_count / identifier_count
        if identifier_count > 0
        else 0
    )

    identifier_digit_ratio = (
        identifier_digit_count / identifier_count
        if identifier_count > 0
        else 0
    )

    return {
        "identifier_count": identifier_count,
        "avg_identifier_length": avg_identifier_length,
        "snake_case_count": snake_case_count,
        "camel_case_count": camel_case_count,
        "pascal_case_count": pascal_case_count,
        "uppercase_identifier_count": uppercase_identifier_count,
        "single_char_identifier_count": single_char_identifier_count,
        "identifier_digit_count": identifier_digit_count,
        "identifier_density": identifier_density,
        "snake_case_ratio": snake_case_ratio,
        "camel_case_ratio": camel_case_ratio,
        "pascal_case_ratio": pascal_case_ratio,
        "uppercase_identifier_ratio": uppercase_identifier_ratio,
        "single_char_identifier_ratio": single_char_identifier_ratio,
        "identifier_digit_ratio": identifier_digit_ratio,
    }


# --------------------------------------------------
# 6. Combine handcrafted features
# --------------------------------------------------

def extract_features(code):
    """
    Combine the existing basic and naming features.
    """

    features = {}

    features.update(extract_basic_features(code))
    features.update(extract_naming_features(code))

    return features


# --------------------------------------------------
# 7. Rule-based evidence
# --------------------------------------------------

def generate_evidence(features):
    """
    Generate human-readable heuristic evidence.

    IMPORTANT:
    These are rule-based observations. They are NOT
    explanations of the SGD model's internal decision.
    """

    evidence = []

    if features["total_lines"] >= 20:
        evidence.append(
            "Relatively large code sample"
        )

    if features["comment_ratio"] < 0.10:
        evidence.append(
            "Low comment ratio"
        )
    elif features["comment_ratio"] >= 0.20:
        evidence.append(
            "Relatively high comment ratio"
        )

    if (
        features["snake_case_count"]
        > features["camel_case_count"]
    ):
        evidence.append(
            "snake_case identifiers are more frequent than CamelCase identifiers"
        )
    elif (
        features["camel_case_count"]
        > features["snake_case_count"]
    ):
        evidence.append(
            "CamelCase identifiers are more frequent than snake_case identifiers"
        )

    if features["avg_identifier_length"] >= 8:
        evidence.append(
            "Descriptive identifiers are present"
        )

    if features["single_char_identifier_count"] >= 5:
        evidence.append(
            "Many single-character identifiers"
        )

    if features["identifier_digit_count"] >= 3:
        evidence.append(
            "Several identifiers contain digits"
        )

    return evidence


# --------------------------------------------------
# 8. Single-code prediction
# --------------------------------------------------

def analyze_code(code):
    """
    Analyze one complete code sample using the
    saved TF-IDF + SGD model.
    """

    if not isinstance(code, str) or not code.strip():
        raise ValueError("Code cannot be empty.")

    code_tfidf = vectorizer.transform([code])

    prediction = model.predict(code_tfidf)[0]

    decision_score = float(
        model.decision_function(code_tfidf)[0]
    )

    if prediction == 1:
        label = "AI"
    else:
        label = "Human"

    features = extract_features(code)

    return {
        "prediction": label,
        "decision_score": decision_score,
        "confidence": get_confidence_level(decision_score),
        "evidence": generate_evidence(features),
    }


# --------------------------------------------------
# 9. Split code into chunks
# --------------------------------------------------

def split_code_into_chunks(
    code,
    lines_per_chunk=5,
    min_non_empty_lines=2
):
    """
    Split source code into fixed-size chunks.

    Existing project defaults:
    - 5 lines per chunk
    - minimum 2 non-empty lines
    """

    lines = code.splitlines()

    chunks = []

    for start in range(0, len(lines), lines_per_chunk):

        chunk_lines = lines[
            start:start + lines_per_chunk
        ]

        chunk_code = "\n".join(chunk_lines)

        non_empty_lines = sum(
            1 for line in chunk_lines
            if line.strip()
        )

        if non_empty_lines < min_non_empty_lines:
            continue

        chunks.append(chunk_code)

    return chunks


# --------------------------------------------------
# 10. Analyze chunks
# --------------------------------------------------

def analyze_chunks(
    code,
    lines_per_chunk=5,
    min_non_empty_lines=2
):
    """
    Independently classify each valid code chunk.
    """

    chunks = split_code_into_chunks(
        code,
        lines_per_chunk=lines_per_chunk,
        min_non_empty_lines=min_non_empty_lines,
    )

    results = []

    for index, chunk in enumerate(chunks, start=1):

        code_tfidf = vectorizer.transform([chunk])

        prediction = model.predict(code_tfidf)[0]

        decision_score = float(
            model.decision_function(code_tfidf)[0]
        )

        if prediction == 1:
            label = "AI"
        else:
            label = "Human"

        results.append({
            "chunk_number": index,
            "code": chunk,
            "prediction": label,
            "decision_score": decision_score,
        })

    return results


# --------------------------------------------------
# 11. Aggregate chunk predictions
# --------------------------------------------------

def aggregate_authorship(chunk_results):
    """
    Combine chunk-level predictions using the project's
    existing 70% threshold.
    """

    total_chunks = len(chunk_results)

    if total_chunks == 0:
        return {
            "overall_prediction": "Insufficient Code",
            "total_chunks": 0,
            "ai_chunks": 0,
            "human_chunks": 0,
            "ai_percentage": 0.0,
            "human_percentage": 0.0,
        }

    ai_chunks = sum(
        1
        for chunk in chunk_results
        if chunk["prediction"] == "AI"
    )

    human_chunks = sum(
        1
        for chunk in chunk_results
        if chunk["prediction"] == "Human"
    )

    ai_percentage = (
        ai_chunks / total_chunks
    ) * 100

    human_percentage = (
        human_chunks / total_chunks
    ) * 100

    if ai_percentage >= 70:
        overall_prediction = "AI"
    elif human_percentage >= 70:
        overall_prediction = "Human"
    else:
        overall_prediction = "Mixed"

    return {
        "overall_prediction": overall_prediction,
        "total_chunks": total_chunks,
        "ai_chunks": ai_chunks,
        "human_chunks": human_chunks,
        "ai_percentage": ai_percentage,
        "human_percentage": human_percentage,
    }


# --------------------------------------------------
# 12. Complete analysis
# --------------------------------------------------

def analyze_complete_code(code):
    """
    Run the complete application-level analysis.

    This combines:
    - single-code prediction
    - confidence
    - heuristic evidence
    - chunk analysis
    - mixed-authorship aggregation
    """

    single_result = analyze_code(code)

    chunk_results = analyze_chunks(code)

    overall_result = aggregate_authorship(chunk_results)

    return {
        **single_result,
        **overall_result,
        "chunks": chunk_results,
    }