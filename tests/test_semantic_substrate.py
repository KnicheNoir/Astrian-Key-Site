#!/usr/bin/env python3
"""Dependency-free contract tests for the Astrian semantic-substrate page."""
from html.parser import HTMLParser
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "semantic-substrate.html"
HTML = PAGE.read_text(encoding="utf-8")


class MarkupAudit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.buttons = []
        self._button = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag == "button":
            self._button = attrs

    def handle_endtag(self, tag):
        if tag == "button":
            self._button = None


class SemanticSubstrateContract(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        match = re.search(r"const letters = \[(.*?)\n  \];", HTML, re.S)
        if not match:
            raise AssertionError("Could not locate canonical letter table")
        cls.letters = re.findall(r'\["([^"]+)",\s*"([^"]+)"\]', match.group(1))
        p = re.search(r"const perspectives = \{(.*?)\n  \};", HTML, re.S)
        if not p:
            raise AssertionError("Could not locate perspective definitions")
        cls.perspective_keys = re.findall(r"^\s{4}([OIGC]):\{", p.group(1), re.M)

    def test_exactly_twenty_two_letters_in_canonical_order(self):
        expected = [
            ("א","Aleph"),("ב","Bet"),("ג","Gimel"),("ד","Dalet"),
            ("ה","He"),("ו","Vav"),("ז","Zayin"),("ח","Chet"),
            ("ט","Tet"),("י","Yod"),("כ","Kaf"),("ל","Lamed"),
            ("מ","Mem"),("נ","Nun"),("ס","Samekh"),("ע","Ayin"),
            ("פ","Pe"),("צ","Tsadi"),("ק","Qof"),("ר","Resh"),
            ("ש","Shin"),("ת","Tav"),
        ]
        self.assertEqual(self.letters, expected)
        self.assertEqual(len({x[0] for x in self.letters}), 22)
        self.assertEqual(len({x[1] for x in self.letters}), 22)

    def test_four_recursive_perspectives_produce_eighty_eight_addresses(self):
        self.assertEqual(self.perspective_keys, ["O", "I", "G", "C"])
        self.assertEqual(len(self.letters) * len(self.perspective_keys), 88)
        for label in ("Observation", "Inference", "Genesis", "Continuity"):
            self.assertIn(label, HTML)

    def test_explorer_controls_and_live_detail_are_present(self):
        required_ids = {
            "letter-rows", "letter-search", "visible-count", "reset-explorer",
            "detail-symbol", "detail-order", "detail-coordinate",
            "detail-title", "detail-description", "detail-note", "copy-address",
        }
        parser = MarkupAudit()
        parser.feed(HTML)
        self.assertTrue(required_ids.issubset(set(parser.ids)))
        self.assertEqual(len(parser.ids), len(set(parser.ids)), "HTML IDs must be unique")
        self.assertIn('aria-live="polite"', HTML)
        self.assertIn('role="group" aria-label="22 Hebrew letters by four semantic perspectives"', HTML)
        self.assertIn('aria-pressed', HTML)
        self.assertIn('setAttribute("aria-pressed",String(active))', HTML)
        self.assertIn('aria-label="Search Hebrew letters"', HTML)
        self.assertIn('addEventListener("input"', HTML)
        self.assertIn('addEventListener("click"', HTML)

    def test_address_is_not_identity_and_history_is_preserved(self):
        required_concepts = [
            "not the identity", "identity(A) ≠ identity(B)",
            "inherited_history", "own_history", "Similarity / identity",
            "Unknown / absent", "Corrections and new assessments",
        ]
        for phrase in required_concepts:
            self.assertIn(phrase, HTML)

    def test_multimodal_expression_uses_a_shared_source_and_declared_rules(self):
        for phrase in (
            "Different faculties. One semantic source.",
            "Vᵢ = fᵢ(S, C, Rᵢ)",
            "source versions", "rule versions", "not necessarily an invertible copy",
        ):
            self.assertIn(phrase, HTML)

    def test_provisional_operations_are_not_misrepresented_as_implemented(self):
        self.assertIn("provisional operation names", HTML)
        self.assertIn("not finalized opcodes", HTML)
        self.assertIn("does not claim", HTML)
        self.assertIn("independently validated", HTML)


if __name__ == "__main__":
    unittest.main(verbosity=2)
