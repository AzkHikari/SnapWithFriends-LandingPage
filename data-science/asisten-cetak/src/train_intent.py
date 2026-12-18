"""Train and compare intent classification models (TF-IDF + LogReg vs TF-IDF + SVM)."""

import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC

from preprocessing import preprocess_text

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "data" / "intent_dataset.csv"
MODELS_DIR = BASE_DIR / "models"


def load_dataset(path: Path) -> pd.DataFrame:
    df = pd.read_csv(path)
    df = df.dropna(subset=["text", "intent"]).copy()
    df["text"] = df["text"].astype(str).str.strip()
    df["intent"] = df["intent"].astype(str).str.strip()
    df = df[df["text"].str.len() > 0]
    df["clean_text"] = df["text"].apply(preprocess_text)
    return df


def build_pipelines():
    tfidf_params = {
        "ngram_range": (1, 2),
        "min_df": 1,
        "sublinear_tf": True,
    }

    logreg_pipeline = Pipeline(
        [
            ("tfidf", TfidfVectorizer(**tfidf_params)),
            (
                "clf",
                LogisticRegression(
                    max_iter=1000,
                    class_weight="balanced",
                    C=2.0,
                    random_state=42,
                ),
            ),
        ]
    )

    svm_base = LinearSVC(class_weight="balanced", C=1.0, random_state=42)
    svm_pipeline = Pipeline(
        [
            ("tfidf", TfidfVectorizer(**tfidf_params)),
            ("clf", CalibratedClassifierCV(svm_base, cv=5, method="sigmoid")),
        ]
    )

    return {
        "tfidf_logreg": logreg_pipeline,
        "tfidf_svm": svm_pipeline,
    }


def train_and_evaluate():
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    df = load_dataset(DATA_PATH)

    class_counts = df["intent"].value_counts().to_dict()
    print(f"Total samples: {len(df)}")
    print("Class distribution:", class_counts)

    X = df["clean_text"]
    y = df["intent"]

    # Stratified 80:20 split; test set is strictly held out from preprocessing/fitting
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    pipelines = build_pipelines()
    results = {}
    best_name = None
    best_f1 = -1.0
    best_model = None

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

    for name, pipe in pipelines.items():
        cv_f1 = cross_val_score(pipe, X_train, y_train, cv=cv, scoring="f1_macro")
        pipe.fit(X_train, y_train)
        y_pred = pipe.predict(X_test)

        acc = float(accuracy_score(y_test, y_pred))
        f1_macro = float(f1_score(y_test, y_pred, average="macro"))
        report = classification_report(y_test, y_pred, output_dict=True)

        results[name] = {
            "accuracy": round(acc, 4),
            "f1_macro": round(f1_macro, 4),
            "cv_f1_macro_mean": round(float(cv_f1.mean()), 4),
            "cv_f1_macro_std": round(float(cv_f1.std()), 4),
            "classification_report": report,
        }

        print(f"\n=== {name} ===")
        print(f"Test Accuracy : {acc:.4f}")
        print(f"Test F1 Macro : {f1_macro:.4f}")
        print(f"CV F1 Macro   : {cv_f1.mean():.4f} (+/- {cv_f1.std():.4f})")
        print(classification_report(y_test, y_pred))

        if f1_macro > best_f1 or (
            f1_macro == best_f1 and acc > results.get(best_name, {}).get("accuracy", -1)
        ):
            best_f1 = f1_macro
            best_name = name
            best_model = pipe

    # Save best model (trained on X_train so test metrics remain honest and reproducible)
    model_path = MODELS_DIR / "intent_model.joblib"
    joblib.dump(best_model, model_path)

    metadata = {
        "selected_model": best_name,
        "dataset_size": len(df),
        "train_size": len(X_train),
        "test_size": len(X_test),
        "split": "80:20 stratified (random_state=42)",
        "class_balance_strategy": "class_weight='balanced'",
        "class_counts": class_counts,
        "labels": sorted(df["intent"].unique().tolist()),
        "metrics": results,
    }

    metrics_path = MODELS_DIR / "intent_metrics.json"
    metrics_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    print(f"\nSelected model: {best_name} (saved to {model_path})")
    print(f"Metrics saved to {metrics_path}")


if __name__ == "__main__":
    train_and_evaluate()
