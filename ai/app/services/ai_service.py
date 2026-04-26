from app.services.ollama_client import chat_json
from app.prompts.prompts import (
    GRADE_SYSTEM, SUGGEST_SYSTEM, VOCABULARY_SYSTEM, TRANSLATE_SYSTEM
)


async def grade_shadowing(script: str, spoken_text: str, duration_sec: float) -> dict:
    """
    Advanced shadowing grader:
    - semantic accuracy (not just char matching)
    - missed/wrong words
    - pitch accent notes
    - personalized study tips
    """
    messages = [
        {
            "role": "user",
            "content": (
                f"スクリプト（正解）:\n{script}\n\n"
                f"ユーザーが読み上げたテキスト:\n{spoken_text}\n\n"
                f"録音時間: {duration_sec:.1f}秒\n\n"
                "上記を比較して評価してください。"
            ),
        }
    ]
    return await chat_json(messages, system=GRADE_SYSTEM)


async def suggest_next(weak_scripts: list[str]) -> dict:
    """
    Analyze weak scripts and suggest what to focus on next.
    """
    scripts_text = "\n---\n".join(weak_scripts[:5])  # limit context
    messages = [
        {
            "role": "user",
            "content": (
                "以下は学習者がスコアの低かったスクリプトです:\n\n"
                f"{scripts_text}\n\n"
                "弱点を分析して次の練習を提案してください。"
            ),
        }
    ]
    return await chat_json(messages, system=SUGGEST_SYSTEM)


async def analyze_vocabulary(script: str) -> dict:
    """
    Extract N2-level vocabulary, grammar points and key expressions from script.
    """
    messages = [
        {
            "role": "user",
            "content": f"以下のスクリプトを分析してください:\n\n{script}",
        }
    ]
    return await chat_json(messages, system=VOCABULARY_SYSTEM)


async def translate(script: str, target_lang: str = "vi") -> dict:
    """
    Translate Japanese script to target language (default: Vietnamese).
    """
    lang_note = "ベトナム語" if target_lang == "vi" else target_lang
    messages = [
        {
            "role": "user",
            "content": (
                f"以下の日本語テキストを{lang_note}に翻訳してください:\n\n{script}"
            ),
        }
    ]
    return await chat_json(messages, system=TRANSLATE_SYSTEM)
