import json
import os
import re
import time
from pathlib import Path
from typing import Any, Dict, List, Optional

import numpy as np

QA_PATH = Path(__file__).resolve().parent.parent / "data" / "bb_circular_qa_100.json"

LOW_CONFIDENCE_ANSWER = (
    "I could not find a strong match in the Bangladesh Bank regulatory Q&A corpus for your question. "
    "Please rephrase using policy keywords (e.g., NPL classification, single borrower limit, capital adequacy), "
    "or escalate to the Compliance team for authoritative interpretation of Bangladesh Bank circulars."
)

_engine: Optional["RIAEngine"] = None


def extract_citation(answer: str) -> Dict[str, str]:
    patterns = [
        (r"BRPD-1 Circular Letter No\.\s*(\d+),\s*dated\s*([\d\w ]+\d{4})", "BRPD-1 Circular Letter No. {}", "dated {}"),
        (r"BRPD-1 Circular No\.\s*([\w/]+),\s*dated\s*([\d\w ]+\d{4})", "BRPD-1 Circular No. {}", "dated {}"),
        (r"BRPD Circular No\.\s*([\w/]+)", "BRPD Circular No. {}", "See answer for full citation"),
        (r"FEPD-1 Circular Letter No\.\s*([\d/\w]+)", "FEPD-1 Circular Letter No. {}", "See answer for full citation"),
        (r"FE Circular No\.\s*([\w/]+)", "FE Circular No. {}", "See answer for full citation"),
    ]
    for pattern, label_fmt, ref_fmt in patterns:
        match = re.search(pattern, answer)
        if match:
            groups = match.groups()
            source = label_fmt.format(groups[0]) if "{}" in label_fmt else label_fmt
            ref = ref_fmt.format(groups[1]) if len(groups) > 1 and "{}" in ref_fmt else ref_fmt
            return {"source": f"Bangladesh Bank {source}", "ref": ref}
    return {"source": "Bangladesh Bank Regulatory Circular", "ref": "See answer for full citation"}


def detect_language(text: str) -> str:
    if re.search(r"[\u0980-\u09FF]", text):
        return "Bangla"
    return "English"


class RIAEngine:
    def __init__(self) -> None:
        with open(QA_PATH, encoding="utf-8") as f:
            self.qa_pairs: List[Dict[str, Any]] = json.load(f)
        self.questions = [q["question"] for q in self.qa_pairs]
        self.languages = [q.get("language", "English") for q in self.qa_pairs]
        self._embeddings = None
        self._tfidf_vec = None
        self._tfidf_matrix = None
        self._use_semantic = False
        self._load_model()

    def _load_model(self) -> None:
        if os.environ.get("RIA_USE_SEMANTIC", "").lower() not in ("1", "true", "yes"):
            self._load_tfidf_fallback()
            return
        try:
            from sentence_transformers import SentenceTransformer

            print("[RIA] Loading sentence-transformer model...")
            encoder = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2")
            corpus = [f"{q['question']} {q['answer']}" for q in self.qa_pairs]
            print("[RIA] Encoding 100 Q&A pairs...")
            self._embeddings = encoder.encode(
                corpus,
                convert_to_numpy=True,
                normalize_embeddings=True,
                show_progress_bar=False,
            )
            self._encoder = encoder
            self._use_semantic = True
            print(f"[RIA] Semantic engine ready. Embedding shape: {self._embeddings.shape}")
        except Exception as exc:
            print(f"[RIA] sentence-transformers unavailable ({exc}). Using TF-IDF fallback.")
            self._load_tfidf_fallback()

    def _load_tfidf_fallback(self) -> None:
        from sklearn.feature_extraction.text import TfidfVectorizer

        corpus = [f"{q['question']} {q['answer']}" for q in self.qa_pairs]
        self._tfidf_vec = TfidfVectorizer(ngram_range=(1, 2), min_df=1)
        self._tfidf_matrix = self._tfidf_vec.fit_transform(corpus)
        print("[RIA] TF-IDF fallback engine ready.")

    def _semantic_search(self, query: str, top_k: int = 3):
        query_vec = self._encoder.encode(
            [query],
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=False,
        )[0]
        scores = np.dot(self._embeddings, query_vec)
        top_indices = np.argsort(scores)[-top_k:][::-1]
        return [(int(i), float(scores[i])) for i in top_indices]

    def _tfidf_search(self, query: str, top_k: int = 3):
        from sklearn.metrics.pairwise import cosine_similarity

        query_vec = self._tfidf_vec.transform([query])
        scores = cosine_similarity(query_vec, self._tfidf_matrix)[0]
        top_indices = np.argsort(scores)[-top_k:][::-1]
        return [(int(i), float(scores[i])) for i in top_indices]

    def search(self, query: str, top_k: int = 3):
        if self._use_semantic:
            return self._semantic_search(query, top_k)
        return self._tfidf_search(query, top_k)

    def query(self, user_input: str) -> Dict[str, Any]:
        t0 = time.perf_counter()
        matches = self.search(user_input.strip(), top_k=1)
        best_idx, best_score = matches[0]
        pair = self.qa_pairs[best_idx]
        citation = extract_citation(pair["answer"])

        if best_score >= 0.65:
            confidence_level = "high"
        elif best_score >= 0.35:
            confidence_level = "medium"
        else:
            confidence_level = "low"

        if best_score < 0.2:
            return {
                "answer": LOW_CONFIDENCE_ANSWER,
                "citation_source": None,
                "citation_ref": None,
                "confidence": round(best_score, 4),
                "confidence_level": "low",
                "matched_question": None,
                "qa_id": None,
                "language": detect_language(user_input),
                "latency_ms": int((time.perf_counter() - t0) * 1000),
            }

        answer = pair["answer"]
        if confidence_level == "medium":
            answer = (
                f"{answer}\n\n(Moderate confidence match — please verify with Compliance before policy decisions.)"
            )

        return {
            "answer": answer,
            "citation_source": citation["source"],
            "citation_ref": citation["ref"],
            "confidence": round(best_score, 4),
            "confidence_level": confidence_level,
            "matched_question": pair["question"],
            "qa_id": pair.get("id"),
            "language": pair.get("language", detect_language(user_input)),
            "latency_ms": int((time.perf_counter() - t0) * 1000),
        }


def _get_engine() -> RIAEngine:
    global _engine
    if _engine is None:
        _engine = RIAEngine()
    return _engine


def query(user_input: str) -> Dict[str, Any]:
    return _get_engine().query(user_input)


def get_topics() -> List[Dict[str, Any]]:
    engine = _get_engine()
    topics = []
    for q in engine.qa_pairs:
        citation = extract_citation(q["answer"])
        topics.append(
            {
                "id": q["id"],
                "question": q["question"],
                "answer": q["answer"],
                "language": q.get("language", "English"),
                "type": q.get("type", "factual"),
                "source": citation["source"],
                "ref": citation["ref"],
            }
        )
    return topics
